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
