import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './pwa/installPrompt' // must load early: the browser fires the install event only once
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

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
