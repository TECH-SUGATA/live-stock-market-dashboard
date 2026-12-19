import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../services/api'
import { SignInCancelled } from '../services/firebase'

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  )
}

/**
 * "or" divider + outlined "Continue with Google" button, shown under the main form button.
 * Always visible; if Google sign-in is not enabled on this deployment yet, clicking explains why.
 */
export default function GoogleButton({ onSuccess, onError }) {
  const { googleAvailable, loginWithGoogle } = useAuth()
  const [busy, setBusy] = useState(false)

  async function click() {
    if (!googleAvailable) {
      onError('Google sign-in is not enabled on this server yet. Please use your email and password for now.')
      return
    }
    setBusy(true)
    try {
      onSuccess(await loginWithGoogle(true))
    } catch (err) {
      if (!(err instanceof SignInCancelled)) onError(err.response ? errorMessage(err) : err.message)
    } finally { setBusy(false) }
  }

  return (
    <div className="mt-6">
      <div className="flex items-center gap-3 mb-5 text-[11px] uppercase tracking-[0.18em] text-slate-500">
        <span className="flex-1 h-px" style={{ background: 'rgba(148,163,184,0.18)' }} />or continue with<span className="flex-1 h-px" style={{ background: 'rgba(148,163,184,0.18)' }} />
      </div>
      <button type="button" onClick={click} disabled={busy}
        className="w-full flex items-center justify-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/5 disabled:opacity-60"
        style={{ background: 'transparent', border: '1px solid rgba(129,140,248,0.4)' }}>
        <GoogleLogo /> {busy ? 'Opening Google…' : 'Continue with Google'}
      </button>
    </div>
  )
}
