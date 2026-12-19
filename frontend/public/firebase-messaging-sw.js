/* Receives push notifications while StockVision is closed or in the background.
   The public Firebase web config is passed in the registration URL. */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js')

const p = new URL(self.location).searchParams
if (p.get('apiKey')) {
  firebase.initializeApp({
    apiKey: p.get('apiKey'),
    projectId: p.get('projectId'),
    appId: p.get('appId'),
    messagingSenderId: p.get('messagingSenderId'),
  })
  // Messages carry a `notification` payload, which the SDK displays automatically.
  firebase.messaging()
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = (event.notification.data && event.notification.data.FCM_MSG && event.notification.data.FCM_MSG.fcmOptions && event.notification.data.FCM_MSG.fcmOptions.link) || '/alerts'
  event.waitUntil(self.clients.openWindow(target))
})
