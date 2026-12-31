import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AuthLayout from '../components/AuthLayout'
import Field, { SubmitButton } from '../components/Field'
import { redeemResetLink, savedResetEmail, tokenEmail } from '../services/firebase'
import api, { errorMessage } from '../services/api'

function passwordProblem(pw) {
  if (pw.length < 8 || pw.length > 72) return 'Use 8 to 72 characters.'
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Include at least one letter and one number.'
  return ''
}

export default function ResetPassword() {
  const navigate = useNavigate()
  const verified = useLocation().state?.idToken || '' // already proven with Google
  const token = useRef(verified) // the link works only once, so keep its token for a retry
  const [email, setEmail] = useState(() => tokenEmail(verified) || savedResetEmail())
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function onSubmit(e) {
    e.preventDefault()
    const errs = {}
    if (!email.trim()) errs.email = 'Enter the email the link was sent to.'
    const problem = passwordProblem(form.password)
    if (problem) errs.password = problem
    if (form.confirm !== form.password) errs.confirm = 'The passwords do not match.'
    setErrors(errs); setFormError('')
    if (Object.keys(errs).length) return
    setLoading(true)
    try {
      if (!token.current) token.current = await redeemResetLink(email.trim().toLowerCase())
      await api.post('/auth/reset-password', { idToken: token.current, password: form.password })
      toast.success('Password changed. Log in with your new password.')
      navigate('/login', { replace: true })
    } catch (err) {
      setFormError(err.isAxiosError ? errorMessage(err) : err.message)
    } finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a new password for your StockVision account."
      footer={<><Link to="/forgot-password" className="text-indigo-400 font-medium hover:underline">Request a new link</Link> · <Link to="/login" className="text-indigo-400 font-medium hover:underline">Log in</Link></>}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <div role="alert" className="rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(244,63,94,0.12)', color: '#fda4af', border: '1px solid rgba(244,63,94,0.3)' }}>{formError}</div>}
        <Field id="email" label="Email address" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} readOnly={Boolean(verified)} placeholder="you@example.com" />
        <Field id="password" label="New password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} placeholder="At least 8 characters" />
        <Field id="confirm" label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} placeholder="Type it again" />
        <SubmitButton loading={loading}>{loading ? 'Saving…' : 'Change password'}</SubmitButton>
      </form>
    </AuthLayout>
  )
}
