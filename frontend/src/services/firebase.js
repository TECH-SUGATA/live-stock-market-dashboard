// Firebase is loaded lazily (dynamic import) so users who never touch Google
// sign-in or push notifications don't download the SDK.
const env = import.meta.env

const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
}
const VAPID_KEY = env.VITE_FIREBASE_VAPID_KEY

// True only when the minimum web config is present, so the UI can hide
// Google / push controls instead of showing buttons that cannot work.
export const firebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId)
export const pushConfigured = Boolean(firebaseConfigured && config.messagingSenderId && VAPID_KEY)

let appPromise
function getApp() {
  if (!appPromise) {
    appPromise = import('firebase/app').then(({ initializeApp, getApps, getApp: existing }) =>
      getApps().length ? existing() : initializeApp(config))
  }
  return appPromise
}

export class SignInCancelled extends Error {}

/** Opens the Google popup and returns a Firebase ID token for the backend to verify. */
export async function signInWithGoogle() {
  const [app, auth] = await Promise.all([getApp(), import('firebase/auth')])
  const instance = auth.getAuth(app)
  try {
    const result = await auth.signInWithPopup(instance, new auth.GoogleAuthProvider())
    const token = await result.user.getIdToken()
    // Our own httpOnly session cookie replaces Firebase's client session.
    await auth.signOut(instance)
    return token
  } catch (err) {
    if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(err.code)) throw new SignInCancelled()
    if (err.code === 'auth/popup-blocked') throw new Error('Your browser blocked the Google sign-in popup. Allow popups for this site and try again.')
    if (err.code === 'auth/unauthorized-domain') throw new Error('This website is not yet authorised for Google sign-in (add it under Firebase → Authentication → Settings → Authorised domains).')
    throw new Error('Google sign-in failed. Please try again.')
  }
}

const RESET_EMAIL_KEY = 'stockvision-reset-email'

async function getAuthInstance() {
  const [app, auth] = await Promise.all([getApp(), import('firebase/auth')])
  return { auth, instance: auth.getAuth(app) }
}

/** Emails a one-time link that opens /reset-password. */
export async function sendResetLink(email) {
  const { auth, instance } = await getAuthInstance()
  try {
    await auth.sendSignInLinkToEmail(instance, email, { url: `${window.location.origin}/reset-password`, handleCodeInApp: true })
  } catch (err) {
    if (err.code === 'auth/quota-exceeded') throw new Error('The daily limit for reset emails is reached. Please try again tomorrow.')
    if (err.code === 'auth/operation-not-allowed') throw new Error('Reset by email is not switched on yet (Firebase: Email link sign-in). Use “Verify with Google” instead.')
    if (err.code === 'auth/unauthorized-continue-uri') throw new Error('This website is not authorised in Firebase. Add it under Authentication → Settings → Authorised domains.')
    throw new Error(`Could not send the email (${err.code || 'unknown error'}). Please try again.`)
  }
  try { localStorage.setItem(RESET_EMAIL_KEY, email) } catch { /* the reset page asks for it instead */ }
}

/** The email inside an ID token, for display only (the server does the real check). */
export function tokenEmail(token) {
  try { return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || '' } catch { return '' }
}

export function savedResetEmail() {
  try { return localStorage.getItem(RESET_EMAIL_KEY) || '' } catch { return '' }
}

/** Uses the emailed link once and returns the ID token that proves who owns the address. */
export async function redeemResetLink(email) {
  const { auth, instance } = await getAuthInstance()
  const link = window.location.href
  const invalid = 'This reset link is invalid, expired or already used. Request a new one.'
  if (!auth.isSignInWithEmailLink(instance, link)) throw new Error(invalid)
  try {
    const result = await auth.signInWithEmailLink(instance, email, link)
    const token = await result.user.getIdToken()
    await auth.signOut(instance)
    try { localStorage.removeItem(RESET_EMAIL_KEY) } catch { /* nothing to clear */ }
    return token
  } catch (err) {
    if (err.code === 'auth/invalid-email') throw new Error('Enter the same email address the link was sent to.')
    throw new Error(invalid)
  }
}

export function pushSupported() {
  return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window
}

/** Asks permission, registers the service worker and returns this browser's FCM token. */
export async function getPushToken() {
  if (!pushConfigured) throw new Error('Push notifications are not configured.')
  if (!pushSupported()) throw new Error('This browser does not support push notifications.')
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new Error('Notifications are blocked. Allow them in your browser settings and try again.')
  const [app, messaging] = await Promise.all([getApp(), import('firebase/messaging')])
  if (!(await messaging.isSupported())) throw new Error('This browser does not support push notifications.')
  // The worker reads the (public) web config from its URL, so no keys are hard-coded in it.
  const qs = new URLSearchParams({ apiKey: config.apiKey, projectId: config.projectId, appId: config.appId, messagingSenderId: config.messagingSenderId })
  const registration = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${qs}`)
  await navigator.serviceWorker.ready
  const token = await messaging.getToken(messaging.getMessaging(app), { vapidKey: VAPID_KEY, serviceWorkerRegistration: registration })
  if (!token) throw new Error('Could not get a push token. Please try again.')
  return token
}
