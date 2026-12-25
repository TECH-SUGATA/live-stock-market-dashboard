import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  Home, TrendingUp, GitCompare, Star, MoreHorizontal, Search, LogOut, Zap, X,
  Bitcoin, SlidersHorizontal, LayoutGrid, BellRing, Briefcase, BarChart2, Code2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import InstallButton from './InstallButton'

const TABS = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/markets', icon: TrendingUp, label: 'Markets' },
  { to: '/compare', icon: GitCompare, label: 'Compare' },
  { to: '/watchlist', icon: Star, label: 'Watchlist' },
]

const MORE = [
  { to: '/portfolio', icon: Briefcase, label: 'Portfolio' },
  { to: '/crypto', icon: Bitcoin, label: 'Crypto' },
  { to: '/alerts', icon: BellRing, label: 'Alerts' },
  { to: '/screener', icon: SlidersHorizontal, label: 'Screener' },
  { to: '/heatmap', icon: LayoutGrid, label: 'Heatmap' },
  { to: '/analytics', icon: BarChart2, label: 'Analytics' },
  { to: '/developer', icon: Code2, label: 'Developer' },
]

const BAR_BG = 'rgba(var(--bar),0.97)'
const BORDER = '1px solid rgba(var(--a),0.18)'

export function MobileHeader({ isLive, onSearch }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenu(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])

  async function onLogout() {
    await logout()
    toast.success('You have been logged out.')
    navigate('/login', { replace: true })
  }

  const initials = user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

  return (
    <header className="sticky top-0 z-40 backdrop-blur" style={{ background: BAR_BG, borderBottom: BORDER, paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="flex items-center gap-2.5 px-4" style={{ height: 60 }}>
        <span className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent-2))' }}>
          <Zap size={18} color="#fff" aria-hidden="true" />
        </span>
        <span className="font-display font-bold text-[17px] flex-1 truncate">StockVision</span>
        <span className="flex max-[359px]:hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
          style={{ background: isLive ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)', color: isLive ? '#10b981' : '#f59e0b' }}>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'currentColor' }} />
          {isLive ? 'Live' : 'Demo'}
        </span>
        <button onClick={onSearch} aria-label="Search stocks and pages" className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl text-slate-300 active:bg-white/10">
          <Search size={19} />
        </button>
        <div ref={ref} className="relative shrink-0">
          <button onClick={() => setMenu((m) => !m)} aria-label="Account" aria-haspopup="menu" aria-expanded={menu}
            className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold" style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent-2))' }}>
            {initials}
          </button>
          {menu && (
            <div role="menu" className="absolute right-0 mt-2 w-60 rounded-xl border p-2" style={{ background: BAR_BG, borderColor: 'var(--border-mid)' }}>
              <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--border-dim)' }}>
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
              </div>
              <button role="menuitem" onClick={onLogout} className="mt-1 w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-slate-200 active:bg-white/10">
                <LogOut size={16} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function Tab({ icon: Icon, label, active }) {
  return (
    <span className="flex flex-col items-center justify-center gap-1 select-none" style={{ height: 68, color: active ? '#e8f4f4' : '#8aa3ab' }}>
      <span className="flex h-8 w-14 items-center justify-center rounded-2xl transition-colors"
        style={active ? { background: 'rgba(var(--a),0.18)', color: 'var(--accent-soft)' } : undefined}>
        <Icon size={21} aria-hidden="true" />
      </span>
      <span className="text-[11px] font-medium">{label}</span>
    </span>
  )
}

export function BottomNav() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const moreActive = open || MORE.some((m) => m.to === pathname)

  useEffect(() => { setOpen(false) }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}
            className="fixed inset-0 z-40" style={{ background: 'rgba(2,4,12,0.7)' }} />
        )}
        {open && (
          <motion.div key="sheet" role="dialog" aria-label="More pages"
            initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="fixed inset-x-0 z-40 rounded-t-3xl px-4 pt-3 pb-5 overflow-y-auto"
            style={{ bottom: 'calc(64px + env(safe-area-inset-bottom))', maxHeight: '70vh', background: 'rgb(var(--surface))', borderTop: BORDER }}>
            <div className="flex items-center justify-between mb-3">
              <p className="font-display font-semibold">More</p>
              <button onClick={() => setOpen(false)} aria-label="Close" className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-400 active:bg-white/10">
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {MORE.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to} onClick={() => setOpen(false)} className="flex flex-col items-center gap-2 rounded-2xl py-4"
                  style={({ isActive }) => ({
                    background: isActive ? 'rgba(var(--a),0.2)' : 'rgba(var(--a),0.07)',
                    border: BORDER, color: isActive ? 'var(--accent-soft)' : '#cbd5e1',
                  })}>
                  <Icon size={21} aria-hidden="true" />
                  <span className="text-xs font-medium">{label}</span>
                </NavLink>
              ))}
            </div>
            <InstallButton />
          </motion.div>
        )}
      </AnimatePresence>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5"
        style={{ background: BAR_BG, borderTop: BORDER, paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.to === '/'} onClick={() => setOpen(false)}>
            {({ isActive }) => <Tab icon={t.icon} label={t.label} active={isActive && !open} />}
          </NavLink>
        ))}
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <Tab icon={MoreHorizontal} label="More" active={moreActive} />
        </button>
      </nav>
    </>
  )
}
