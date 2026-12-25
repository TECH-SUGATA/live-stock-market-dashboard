import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Home, TrendingUp, Briefcase, Bell, MoreHorizontal } from 'lucide-react'

const tabs = [['/', 'Home', Home], ['/markets', 'Markets', TrendingUp], ['/portfolio', 'Portfolio', Briefcase], ['/alerts', 'Alerts', Bell]]
const more = [['/watchlist', 'Watchlist'], ['/crypto', 'Crypto'], ['/analytics', 'Analytics'], ['/compare', 'Compare'], ['/screener', 'Screener'], ['/heatmap', 'Heatmap'], ['/developer', 'Developer']]

const css = `
.mnav { display: none; }
@media (max-width: 767px) {
  :root { --bg-void: #070f14; --border-dim: rgba(62,230,207,.14); }
  html { -webkit-tap-highlight-color: transparent; overscroll-behavior-y: none; }
  body, .min-h-screen { background: #070f14 !important; font-family: Roboto, system-ui, sans-serif; }
  aside { display: none !important; }
  .min-h-screen.flex.flex-col { padding-left: 0 !important; }
  header.fixed { left: 0 !important; height: 64px !important; padding: 0 16px; background: #0c1a21 !important; }
  header + div, header ~ div[style*="72px"] { padding-top: 64px !important; }
  main { padding: 16px 12px calc(104px + env(safe-area-inset-bottom)) !important; }
  main .grid { gap: 12px !important; }
  main [class*="card"], main [class*="glass"] { border-radius: 24px !important; background: #10202a !important;
    border-color: #1d3a3f !important; box-shadow: none !important; }
  main button, main input, main select { min-height: 44px; border-radius: 22px; }
  .mnav { display: block; position: fixed; left: 0; right: 0; bottom: 0; z-index: 60;
    background: #0c1a21; padding-bottom: env(safe-area-inset-bottom); }
  .mnav-row { display: grid; grid-template-columns: repeat(5, 1fr); height: 80px; }
  .mnav-tab { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
    font-size: 12px; font-weight: 500; color: #9bb0b8; background: none; border: 0; user-select: none; }
  .mnav-icon { display: flex; align-items: center; justify-content: center; width: 60px; height: 32px;
    border-radius: 16px; transition: background .2s; }
  .mnav-tab:active .mnav-icon { background: rgba(62,230,207,.12); }
  .mnav-tab.active { color: #e8f4f4; }
  .mnav-tab.active .mnav-icon { background: #164e4a; color: #3ee6cf; }
  .mnav-sheet { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px 16px;
    border-radius: 28px 28px 0 0; background: #10202a; }
  .mnav-sheet::before { content: ""; grid-column: 1 / -1; justify-self: center; width: 32px; height: 4px;
    border-radius: 2px; background: #5a737b; margin-bottom: 8px; }
  .mnav-sheet a { padding: 16px; border-radius: 16px; background: #172b36; color: #e8f4f4; }
  .mnav-sheet a.active { background: #164e4a; color: #3ee6cf; }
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
              <span className="mnav-icon"><Icon size={22} /></span>{label}
            </NavLink>
          ))}
          <button type="button" className={`mnav-tab${open ? ' active' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open}>
            <span className="mnav-icon"><MoreHorizontal size={22} /></span>More
          </button>
        </div>
      </nav>
    </>
  )
}
