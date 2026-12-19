import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AuthLayout from '../components/AuthLayout'
import GoogleButton from '../components/GoogleButton'
import Field, { SubmitButton } from '../components/Field'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../services/api'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/
const LEVELS = [
  { label: 'Too weak', color: '#f43f5e' }, { label: 'Weak', color: '#f97316' },
  { label: 'Fair', color: '#eab308' },     { label: 'Good', color: '#22c55e' },
  { label: 'Strong', color: '#10b981' },
]

function strength(pw) {
  if (!pw) return 0
  let s = 0
  if (pw.length >= 8) s++
  if (pw.length >= 12) s++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return Math.min(4, Math.max(pw.length < 8 ? 0 : 1, s - 1))
}

export default function Signup() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', agree: false })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const level = useMemo(() => strength(form.password), [form.password])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  async function onSubmit(e) {
    e.preventDefault()
    const errs = {}
    if (form.name.trim().length < 2) errs.name = 'Enter your full name.'
    if (!EMAIL_RE.test(form.email.trim())) errs.email = 'Enter a valid email address.'
    if (form.password.length < 8) errs.password = 'Use at least 8 characters.'
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) errs.password = 'Include at least one letter and one number.'
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match.'
    if (!form.agree) errs.agree = 'Please confirm to continue.'
    setErrors(errs); setFormError('')
    if (Object.keys(errs).length) return
    setLoading(true)
    try {
      const user = await register(form.name.trim(), form.email.trim(), form.password)
      toast.success(`Account created. Welcome, ${user.name.split(' ')[0]}!`)
      navigate('/', { replace: true })
    } catch (err) {
      setFormError(errorMessage(err))
    } finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start tracking markets with StockVision."
      footer={<>Already have an account? <Link to="/login" className="text-indigo-400 font-medium hover:underline">Log in</Link></>}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <div role="alert" className="rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(244,63,94,0.12)', color: '#fda4af', border: '1px solid rgba(244,63,94,0.3)' }}>{formError}</div>}
        <Field id="name" label="Full name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} placeholder="Your full name" />
        <Field id="email" label="Email address" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" />
        <div>
          <Field id="password" label="Password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} placeholder="At least 8 characters" />
          {form.password && (
            <div className="mt-2" aria-live="polite">
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i <= level - 1 || (level === 0 && i === 0) ? LEVELS[level].color : 'rgba(148,163,184,0.2)' }} />
                ))}
              </div>
              <p className="mt-1 text-xs" style={{ color: LEVELS[level].color }}>{LEVELS[level].label}</p>
            </div>
          )}
        </div>
        <Field id="confirm" label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} placeholder="Repeat your password" />
        <div>
          <label className="flex items-start gap-2.5 text-sm text-slate-300 select-none">
            <input type="checkbox" checked={form.agree} onChange={set('agree')} className="h-4 w-4 mt-0.5 accent-indigo-500" />
            <span>I understand StockVision provides educational market information, not financial advice.</span>
          </label>
          {errors.agree && <p role="alert" className="mt-1.5 text-sm" style={{ color: 'var(--loss)' }}>{errors.agree}</p>}
        </div>
        <SubmitButton loading={loading}>{loading ? 'Creating account…' : 'Create account'}</SubmitButton>
      </form>
      <GoogleButton
        onSuccess={(user) => { toast.success(`Welcome, ${user.name.split(' ')[0]}!`); navigate('/', { replace: true }) }}
        onError={setFormError} />
    </AuthLayout>
  )
}
