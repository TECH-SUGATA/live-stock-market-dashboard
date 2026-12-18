import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LogOut, ChevronDown } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar({ sidebarOpen }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenu(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  async function onLogout() {
    await logout()
    toast.success('You have been logged out.')
    navigate('/login', { replace: true })
  }

  const initials = user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

  return (
    <header className="fixed top-0 right-0 z-40 flex items-center justify-between px-5 border-b backdrop-blur"
      style={{ height: 72, left: sidebarOpen ? 272 : 88, background: 'rgba(4,6,15,0.85)', borderColor: 'var(--border-dim)', transition: 'left .25s' }}>
      <div>
        <p className="text-xs text-slate-500">Welcome back</p>
        <p className="font-display font-semibold">{user.name}</p>
      </div>
      <div ref={ref} className="relative">
        <button onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu}
          className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-white/5">
          <span className="h-9 w-9 rounded-full flex items-center justify-center text-sm font-semibold" style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)' }}>{initials}</span>
          <ChevronDown size={16} className="text-slate-400" />
        </button>
        {menu && (
          <div role="menu" className="absolute right-0 mt-2 w-60 rounded-xl border p-2" style={{ background: 'rgba(8,13,30,0.98)', borderColor: 'var(--border-mid)' }}>
            <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--border-dim)' }}>
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            </div>
            <button role="menuitem" onClick={onLogout} className="mt-1 w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-white/5">
              <LogOut size={16} /> Log out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
