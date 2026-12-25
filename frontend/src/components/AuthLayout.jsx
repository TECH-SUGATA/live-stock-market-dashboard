import { motion } from 'framer-motion'
import { Zap, LineChart, ShieldCheck, Sparkles } from 'lucide-react'
import InstallButton from './InstallButton'

const POINTS = [
  { icon: LineChart,   text: 'Live market data, portfolios and watchlists in one place' },
  { icon: Sparkles,    text: 'Transparent, rule-based market insights' },
  { icon: ShieldCheck, text: 'Passwords hashed with bcrypt, sessions in httpOnly cookies' },
]

export function Logo({ size = 40 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.3, background: 'linear-gradient(135deg,var(--accent),var(--accent-2))' }}
         className="flex items-center justify-center shrink-0">
      <Zap size={size * 0.5} color="#fff" />
    </div>
  )
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <aside className="hidden lg:flex flex-col justify-between p-12 border-r" style={{ borderColor: 'var(--border-dim)', background: 'linear-gradient(160deg, rgba(var(--a),0.14), rgba(6,182,212,0.06) 60%, transparent)' }}>
        <div className="flex items-center gap-3"><Logo /><span className="font-display text-xl font-bold">StockVision</span></div>
        <div>
          <h2 className="font-display text-4xl font-bold leading-tight">Intelligent Markets.<br />Smarter Decisions.</h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-slate-300">
                <Icon size={20} className="mt-0.5 text-cyan-400 shrink-0" /><span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-slate-500">Educational project. Not a brokerage or investment advisory service.</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8"><Logo /><span className="font-display text-xl font-bold">StockVision</span></div>
          <h1 className="font-display text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-slate-400">{subtitle}</p>
          <div className="mt-8 rounded-2xl p-6 border backdrop-blur" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-mid)' }}>
            {children}
          </div>
          <p className="mt-6 text-center text-sm text-slate-400">{footer}</p>
          <InstallButton />
        </motion.div>
      </main>
    </div>
  )
}
