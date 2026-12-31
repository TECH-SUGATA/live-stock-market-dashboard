import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Field, { SubmitButton } from '../components/Field'
import { sendResetLink } from '../services/firebase'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/

export default function ForgotPassword() {
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email || '')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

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
    <AuthLayout title="Forgot password?" subtitle="We'll email you a link to set a new one."
      footer={<Link to="/login" className="text-indigo-400 font-medium hover:underline">Back to log in</Link>}>
      {sent ? (
        <div role="status" className="rounded-xl px-4 py-4 text-sm leading-relaxed text-slate-200"
          style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
          Check <b>{email.trim()}</b> for the reset link. Look in the spam folder too. The link works once.
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {formError && <div role="alert" className="rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(244,63,94,0.12)', color: '#fda4af', border: '1px solid rgba(244,63,94,0.3)' }}>{formError}</div>}
          <Field id="email" label="Email address" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} placeholder="you@example.com" />
          <SubmitButton loading={loading}>{loading ? 'Sending…' : 'Send reset link'}</SubmitButton>
        </form>
      )}
    </AuthLayout>
  )
}
