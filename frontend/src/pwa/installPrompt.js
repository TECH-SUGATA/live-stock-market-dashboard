// Captures the browser's install event as early as possible so the button can use it later.
let deferred = null
let installed = false
const listeners = new Set()
const emit = () => listeners.forEach((fn) => fn())

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferred = e
  emit()
})
window.addEventListener('appinstalled', () => {
  deferred = null
  installed = true
  emit()
})

export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }

export const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true

export const isInstalled = () => installed || isStandalone()

export const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** Shows the native install dialog. Returns false when the browser has not offered one. */
export async function promptInstall() {
  if (!deferred) return false
  const event = deferred
  deferred = null // an install event can only be used once
  event.prompt()
  await event.userChoice
  emit()
  return true
}
