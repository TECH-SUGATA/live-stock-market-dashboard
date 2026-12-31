import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AuthLayout from '../components/AuthLayout'
import GoogleButton from '../components/GoogleButton'
import Field, { SubmitButton } from '../components/Field'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../services/api'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/

export default function Login() {
  const { login, googleAvailable } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  async function onSubmit(e) {
    e.preventDefault()
    const errs = {}
    if (!EMAIL_RE.test(form.email.trim())) errs.email = 'Enter a valid email address.'
    if (!form.password) errs.password = 'Enter your password.'
    setErrors(errs); setFormError('')
    if (Object.keys(errs).length) return
    setLoading(true)
    try {
      const user = await login(form.email.trim(), form.password, form.remember)
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`)
      navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      setFormError(errorMessage(err))
    } finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to your StockVision account."
      footer={<>New to StockVision? <Link to="/signup" className="text-indigo-400 font-medium hover:underline">Create an account</Link></>}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <div role="alert" className="rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(244,63,94,0.12)', color: '#fda4af', border: '1px solid rgba(244,63,94,0.3)' }}>{formError}</div>}
        <Field id="email" label="Email address" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" />
        <Field id="password" label="Password" type="password" autoComplete="current-password" value={form.password} onChange={set('password')} error={errors.password} placeholder="Your password"
          right={googleAvailable && <Link to="/forgot-password" state={{ email: form.email }} className="text-sm text-indigo-400 font-medium hover:underline">Forgot password?</Link>} />
        <label className="flex items-center gap-2.5 text-sm text-slate-300 select-none">
          <input type="checkbox" checked={form.remember} onChange={set('remember')} className="h-4 w-4 accent-indigo-500" />
          Keep me signed in for 30 days
        </label>
        <SubmitButton loading={loading}>{loading ? 'Logging in…' : 'Log in'}</SubmitButton>
      </form>
      <GoogleButton
        onSuccess={(user) => { toast.success(`Welcome, ${user.name.split(' ')[0]}!`); navigate(location.state?.from || '/', { replace: true }) }}
        onError={setFormError} />
    </AuthLayout>
  )
}
