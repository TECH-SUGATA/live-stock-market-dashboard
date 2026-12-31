import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Field, { SubmitButton } from '../components/Field'
import { sendResetLink, signInWithGoogle, SignInCancelled } from '../services/firebase'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/

export default function ForgotPassword() {
  const location = useLocation()
  const navigate = useNavigate()
  const [verifying, setVerifying] = useState(false)
  const [email, setEmail] = useState(location.state?.email || '')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function onGoogle() {
    setFormError(''); setVerifying(true)
    try {
      const idToken = await signInWithGoogle()
      navigate('/reset-password', { state: { idToken } })
    } catch (err) {
      if (!(err instanceof SignInCancelled)) setFormError(err.message)
      setVerifying(false)
    }
  }

  async function onSubmit(e) {
    e.preventDefault()
    setFormError('')
    if (!EMAIL_RE.test(email.trim())) return setError('Enter a valid email address.')
    setError(''); setLoading(true)
    try {
      await sendResetLink(email.trim().toLowerCase())
      setSent(true)
    } catch (err) {
      setFormError(err.message)
    } finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Forgot password?" subtitle="Confirm it's you, then set a new password."
      footer={<Link to="/login" className="text-indigo-400 font-medium hover:underline">Back to log in</Link>}>
      <div className="space-y-5">
        {formError && <div role="alert" className="rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(244,63,94,0.12)', color: '#fda4af', border: '1px solid rgba(244,63,94,0.3)' }}>{formError}</div>}
        <button type="button" onClick={onGoogle} disabled={verifying}
          className="w-full rounded-xl py-3 font-semibold text-white disabled:opacity-60 transition active:scale-[0.98]"
          style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent-2))' }}>
          {verifying ? 'Opening Google…' : 'Verify with Google'}
        </button>
        <p className="text-xs text-slate-400 text-center">Fastest. Choose the Google account with the same email as your StockVision account.</p>
        <p className="text-xs uppercase tracking-widest text-slate-500 text-center">or get an email link</p>
        {sent ? (
          <div role="status" className="rounded-xl px-4 py-4 text-sm leading-relaxed text-slate-200"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
            Check <b>{email.trim()}</b> for the reset link. Look in the spam folder too. The link works once.
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <Field id="email" label="Email address" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} placeholder="you@example.com" />
            <SubmitButton loading={loading}>{loading ? 'Sending…' : 'Email me a link'}</SubmitButton>
          </form>
        )}
      </div>
    </AuthLayout>
  )
}
