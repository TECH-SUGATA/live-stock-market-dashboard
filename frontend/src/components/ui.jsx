import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'

export const card = {
  background: 'rgba(var(--surface),0.8)',
  border: '1px solid rgba(var(--a),0.15)',
  borderRadius: 16,
  padding: 20,
}

export const tooltipStyle = {
  background: 'rgba(var(--bar),0.95)',
  border: '1px solid rgba(var(--a),0.25)',
  borderRadius: 8,
  fontFamily: 'DM Sans',
  fontSize: 12,
}

export function Page({ title, subtitle, actions, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
      style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 26, color: '#f1f5f9', margin: 0, letterSpacing: '-0.02em' }}>{title}</h1>
          {subtitle && <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </motion.div>
  )
}

export function Change({ pct, size = 13 }) {
  const pos = pct >= 0
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: pos ? '#10b981' : '#f43f5e', fontSize: size, fontFamily: 'DM Sans', fontWeight: 600 }}>
      {pos ? <TrendingUp size={size - 1} /> : <TrendingDown size={size - 1} />}
      {pos ? '+' : ''}{pct.toFixed(2)}%
    </span>
  )
}

export const inputStyle = {
  background: 'rgba(var(--surface),0.8)',
  border: '1px solid rgba(var(--a),0.2)',
  borderRadius: 10,
  padding: '9px 12px',
  color: '#f1f5f9',
  fontFamily: 'DM Sans',
  fontSize: 13,
  outline: 'none',
}

export const primaryBtn = {
  background: 'linear-gradient(135deg, var(--accent),var(--accent-2))',
  border: 'none',
  borderRadius: 10,
  padding: '9px 16px',
  color: '#fff',
  fontFamily: 'DM Sans',
  fontWeight: 600,
  fontSize: 13,
  cursor: 'pointer',
}

export const fmtMcap = (b) => (b >= 1000 ? `$${(b / 1000).toFixed(2)}T` : `$${b.toFixed(0)}B`)

export const fmtVol = (v) => (v == null ? '—' : `${(v / 1e6).toFixed(1)}M`)

export function DataBadge({ live }) {
  return (
    <span title={live ? 'Quotes from Finnhub, refreshed every minute' : 'Simulated demo prices — set FINNHUB_API_KEY on the backend for live quotes'}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 999, fontFamily: 'DM Sans',
        color: live ? '#10b981' : '#f59e0b', background: live ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', border: `1px solid ${live ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}` }}>
      <i style={{ width: 6, height: 6, borderRadius: 99, background: 'currentColor' }} />{live ? 'Live data' : 'Demo data'}
    </span>
  )
}
