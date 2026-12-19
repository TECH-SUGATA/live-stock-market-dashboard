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
