import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Home, TrendingUp, Briefcase, Bell, MoreHorizontal } from 'lucide-react'

const tabs = [['/', 'Home', Home], ['/markets', 'Markets', TrendingUp], ['/portfolio', 'Portfolio', Briefcase], ['/alerts', 'Alerts', Bell]]
const more = [['/watchlist', 'Watchlist'], ['/crypto', 'Crypto'], ['/analytics', 'Analytics'], ['/compare', 'Compare'], ['/screener', 'Screener'], ['/heatmap', 'Heatmap'], ['/developer', 'Developer']]

const css = `
.mnav { display: none; }
@media (max-width: 767px) {
  aside { display: none !important; }
  .min-h-screen.flex.flex-col { padding-left: 0 !important; }
  header.fixed { left: 0 !important; }
  main { padding: 16px 14px calc(92px + env(safe-area-inset-bottom)) !important; }
  .mnav { display: block; position: fixed; left: 0; right: 0; bottom: 0; z-index: 60;
    background: #0c1a21; border-top: 1px solid #1d3a3f; padding-bottom: env(safe-area-inset-bottom); }
  .mnav-row { display: grid; grid-template-columns: repeat(5, 1fr); }
  .mnav-tab { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 0;
    font-size: 11px; color: #8aa0aa; background: none; border: 0; }
  .mnav-tab.active { color: #3ee6cf; }
  .mnav-sheet { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px; }
  .mnav-sheet a { padding: 14px; border-radius: 14px; border: 1px solid #1d3a3f; color: #e8f4f4; }
  .mnav-sheet a.active { border-color: #3ee6cf; color: #3ee6cf; }
}`

export default function MobileNav() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  return (
    <>
      <style>{css}</style>
      <nav className="mnav">
        {open && (
          <div className="mnav-sheet">
            {more.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          </div>
        )}
        <div className="mnav-row">
          {tabs.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `mnav-tab${isActive ? ' active' : ''}`}>
              <Icon size={22} />{label}
            </NavLink>
          ))}
          <button type="button" className={`mnav-tab${open ? ' active' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open}>
            <MoreHorizontal size={22} />More
          </button>
        </div>
      </nav>
    </>
  )
}
