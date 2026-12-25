import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, GitCompare, Star, CornerDownLeft } from 'lucide-react'
import { UNIVERSE } from '../data/universe'
import { Change } from './ui'

const PAGES = [
  { label: 'Dashboard', to: '/' }, { label: 'Markets', to: '/markets' },
  { label: 'Compare stocks', to: '/compare' }, { label: 'Crypto', to: '/crypto' }, { label: 'Screener', to: '/screener' },
  { label: 'Market heatmap', to: '/heatmap' }, { label: 'Price alerts', to: '/alerts' },
  { label: 'Portfolio', to: '/portfolio' }, { label: 'Watchlist', to: '/watchlist' },
  { label: 'Analytics', to: '/analytics' }, { label: 'Developer', to: '/developer' },
]

export default function CommandPalette({ open, setOpen, stocks, onWatch }) {
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o) }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  useEffect(() => { if (open) { setQ(''); setIdx(0); setTimeout(() => inputRef.current?.focus(), 30) } }, [open])

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    const quote = Object.fromEntries(stocks.map((s) => [s.symbol, s]))
    const equities = UNIVERSE
      .filter((u) => !term || u.symbol.toLowerCase().includes(term) || u.name.toLowerCase().includes(term) || u.sector.toLowerCase().includes(term))
      .slice(0, term ? 8 : 5)
      .map((u) => ({ kind: 'stock', u, quote: quote[u.symbol] }))
    const pages = PAGES.filter((p) => !term || p.label.toLowerCase().includes(term)).slice(0, 4).map((p) => ({ kind: 'page', p }))
    return [...equities, ...pages]
  }, [q, stocks])

  function pick(item) {
    if (!item) return
    setOpen(false)
    if (item.kind === 'page') navigate(item.p.to)
    else navigate(`/compare?symbols=${item.u.symbol}`)
  }

  function onInputKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, results.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)) }
    if (e.key === 'Enter') pick(results[idx])
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={() => setOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(2,4,12,0.7)', backdropFilter: 'blur(6px)', display: 'flex', justifyContent: 'center', paddingTop: '14vh' }}>
          <motion.div initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }}
            onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-label="Search"
            style={{ width: 'min(620px, 92vw)', height: 'fit-content', background: 'rgba(var(--bar),0.98)', border: '1px solid rgba(var(--a),0.35)', borderRadius: 18, boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 40px rgba(var(--a),0.15)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px', borderBottom: '1px solid rgba(var(--a),0.15)' }}>
              <Search size={18} color="var(--accent-soft)" />
              <input ref={inputRef} autoFocus value={q} onChange={(e) => { setQ(e.target.value); setIdx(0) }} onKeyDown={onInputKey}
                placeholder="Search stocks, sectors or pages…"
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: '#f1f5f9', fontFamily: 'DM Sans', fontSize: 15 }} />
              <kbd style={{ fontSize: 11, color: '#64748b', border: '1px solid rgba(var(--a),0.25)', borderRadius: 6, padding: '2px 6px' }}>Esc</kbd>
            </div>
            <div style={{ maxHeight: 380, overflowY: 'auto', padding: 8 }}>
              {results.length === 0 && <p style={{ padding: 20, textAlign: 'center', color: '#64748b', fontSize: 13 }}>No matches for “{q}”.</p>}
              {results.map((r, i) => (
                <div key={r.kind + (r.u?.symbol || r.p?.to)} onMouseEnter={() => setIdx(i)} onClick={() => pick(r)}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 10, cursor: 'pointer', background: i === idx ? 'rgba(var(--a),0.16)' : 'transparent' }}>
                  {r.kind === 'stock' ? (
                    <>
                      <span style={{ width: 52, fontFamily: 'DM Sans', fontWeight: 700, color: '#f1f5f9', fontSize: 14 }}>{r.u.symbol}</span>
                      <span style={{ flex: 1, color: '#94a3b8', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.u.name}</span>
                      {r.quote && <><span style={{ color: '#f1f5f9', fontSize: 13 }}>${r.quote.price.toFixed(2)}</span><Change pct={r.quote.changePct} size={12} /></>}
                      <button title="Add to watchlist" onClick={(e) => { e.stopPropagation(); onWatch(r.u.symbol) }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f59e0b', display: 'flex' }}><Star size={15} /></button>
                      <GitCompare size={15} color="#64748b" />
                    </>
                  ) : (
                    <>
                      <span style={{ flex: 1, color: '#e2e8f0', fontSize: 14 }}>Go to {r.p.label}</span>
                      <CornerDownLeft size={14} color="#64748b" />
                    </>
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 16, padding: '8px 16px', borderTop: '1px solid rgba(var(--a),0.12)', fontSize: 11, color: '#64748b' }}>
              <span>↑↓ navigate</span><span>↵ open / compare</span><span>Ctrl/⌘ K toggle</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
