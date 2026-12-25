import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function Field({ id, label, error, type = 'text', right, ...props }) {
  const [show, setShow] = useState(false)
  const isPw = type === 'password'
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={id} className="text-sm font-medium text-slate-300">{label}</label>
        {right}
      </div>
      <div className="relative">
        <input id={id} type={isPw && show ? 'text' : type} aria-invalid={!!error} aria-describedby={error ? id + '-err' : undefined}
          className="w-full rounded-xl px-4 py-3 text-base bg-slate-900/60 border outline-none transition focus:ring-2 focus:ring-indigo-500/50"
          style={{ borderColor: error ? 'var(--loss)' : 'var(--border-mid)', paddingRight: isPw ? 48 : undefined }} {...props} />
        {isPw && (
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute right-1 top-1/2 -translate-y-1/2 p-2.5 text-slate-400 hover:text-slate-200">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p id={id + '-err'} role="alert" className="mt-1.5 text-sm" style={{ color: 'var(--loss)' }}>{error}</p>}
    </div>
  )
}

export function SubmitButton({ loading, children }) {
  return (
    <button type="submit" disabled={loading}
      className="w-full rounded-xl py-3 font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60 transition active:scale-[0.98]"
      style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent-2))' }}>
      {loading && <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />}
      {children}
    </button>
  )
}
