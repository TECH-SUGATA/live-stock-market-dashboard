// Keep any existing registration: push setup registers the same worker with its Firebase config.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      if (!(await navigator.serviceWorker.getRegistration())) {
        await navigator.serviceWorker.register('/firebase-messaging-sw.js')
      }
    } catch (err) {
      console.warn('Offline support unavailable', err)
    }
  })
}
