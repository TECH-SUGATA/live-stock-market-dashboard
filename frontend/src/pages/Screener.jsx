import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpDown, GitCompare, Star, RotateCcw } from 'lucide-react'
import { UNIVERSE as SAMPLE, SECTORS, SECTOR_COLORS } from '../data/universe'
import { Page, Change, DataBadge, card, inputStyle, fmtMcap } from '../components/ui'

const DEFAULTS = { sector: 'All', minMcap: 0, maxPe: 500, minDiv: 0, moversOnly: false }

export default function Screener({ stocks = [], watchlist = [], onAdd, universe = SAMPLE, isLive = false }) {
  const [f, setF] = useState(DEFAULTS)
  const [sort, setSort] = useState({ key: 'mcap', dir: -1 })
  const navigate = useNavigate()
  const quote = useMemo(() => Object.fromEntries(stocks.map((s) => [s.symbol, s])), [stocks])

  const rows = useMemo(() => {
    const out = universe.map((u) => ({ ...u, price: quote[u.symbol]?.price ?? u.base, pct: quote[u.symbol]?.changePct ?? 0 }))
      .filter((r) => (f.sector === 'All' || r.sector === f.sector) && r.mcap >= f.minMcap && r.pe <= f.maxPe && r.div >= f.minDiv && (!f.moversOnly || Math.abs(r.pct) >= 1))
    return out.sort((a, b) => (typeof a[sort.key] === 'string' ? a[sort.key].localeCompare(b[sort.key]) : a[sort.key] - b[sort.key]) * sort.dir)
  }, [f, sort, quote, universe])

  const th = (key, label, align = 'right') => (
    <th onClick={() => setSort((s) => ({ key, dir: s.key === key ? -s.dir : -1 }))}
      style={{ cursor: 'pointer', textAlign: align, padding: '0 12px 12px', color: sort.key === key ? 'var(--accent-soft)' : '#64748b', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>
      {label} <ArrowUpDown size={10} style={{ verticalAlign: 'middle' }} />
    </th>
  )

  const label = { fontSize: 11, color: '#64748b', display: 'block', marginBottom: 6 }

  return (
    <Page title="Stock screener" subtitle={`${rows.length} of ${universe.length} stocks match your filters`}
      actions={<div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><DataBadge live={isLive} /><button onClick={() => setF(DEFAULTS)} style={{ ...inputStyle, cursor: 'pointer', display: 'flex', gap: 6, alignItems: 'center' }}><RotateCcw size={13} /> Reset</button></div>}>
      <div style={{ ...card, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, alignItems: 'end' }}>
        <div><label style={label}>Sector</label>
          <select value={f.sector} onChange={(e) => setF({ ...f, sector: e.target.value })} style={{ ...inputStyle, width: '100%' }}>
            <option>All</option>{SECTORS.map((s) => <option key={s}>{s}</option>)}
          </select></div>
        <div><label style={label}>Min market cap</label>
          <select value={f.minMcap} onChange={(e) => setF({ ...f, minMcap: +e.target.value })} style={{ ...inputStyle, width: '100%' }}>
            <option value={0}>Any</option><option value={100}>$100B+</option><option value={500}>$500B+</option><option value={1000}>$1T+</option>
          </select></div>
        <div><label style={label}>Max P/E: {f.maxPe === 500 ? 'Any' : f.maxPe}</label>
          <input type="range" min={10} max={500} step={5} value={f.maxPe} onChange={(e) => setF({ ...f, maxPe: +e.target.value })} style={{ width: '100%' }} /></div>
        <div><label style={label}>Min dividend yield: {f.minDiv}%</label>
          <input type="range" min={0} max={6} step={0.5} value={f.minDiv} onChange={(e) => setF({ ...f, minDiv: +e.target.value })} style={{ width: '100%' }} /></div>
        <label style={{ ...label, display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, cursor: 'pointer' }}>
          <input type="checkbox" checked={f.moversOnly} onChange={(e) => setF({ ...f, moversOnly: e.target.checked })} /> Big movers only (±1%)
        </label>
      </div>

      <div style={{ ...card, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}>
          <thead><tr>
            {th('symbol', 'Symbol', 'left')}{th('sector', 'Sector', 'left')}{th('price', 'Price')}{th('pct', 'Today')}
            {th('mcap', 'Mkt cap')}{th('pe', 'P/E')}{th('div', 'Yield')}{th('beta', 'Beta')}<th />
          </tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.symbol} style={{ borderTop: '1px solid rgba(var(--a),0.07)' }}>
                <td style={{ padding: '11px 12px' }}><b style={{ color: '#f1f5f9' }}>{r.symbol}</b><div style={{ fontSize: 11, color: '#64748b' }}>{r.name}</div></td>
                <td style={{ padding: '11px 12px' }}><span style={{ fontSize: 12, color: SECTOR_COLORS[r.sector] }}>● {r.sector}</span></td>
                <td style={{ padding: '11px 12px', textAlign: 'right', color: '#f1f5f9', fontSize: 14 }}>${r.price.toFixed(2)}</td>
                <td style={{ padding: '11px 12px', textAlign: 'right' }}><Change pct={r.pct} /></td>
                <td style={{ padding: '11px 12px', textAlign: 'right', color: '#cbd5e1', fontSize: 13 }}>{fmtMcap(r.mcap)}</td>
                <td style={{ padding: '11px 12px', textAlign: 'right', color: '#cbd5e1', fontSize: 13 }}>{r.pe.toFixed(1)}</td>
                <td style={{ padding: '11px 12px', textAlign: 'right', color: '#cbd5e1', fontSize: 13 }}>{r.div.toFixed(2)}%</td>
                <td style={{ padding: '11px 12px', textAlign: 'right', color: '#cbd5e1', fontSize: 13 }}>{r.beta.toFixed(2)}</td>
                <td style={{ padding: '11px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <button title="Compare" onClick={() => navigate(`/compare?symbols=${r.symbol}`)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent-soft)' }}><GitCompare size={16} /></button>
                  <button title="Add to watchlist" onClick={() => onAdd(r.symbol)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: watchlist.includes(r.symbol) ? '#f59e0b' : '#64748b' }}><Star size={16} fill={watchlist.includes(r.symbol) ? '#f59e0b' : 'none'} /></button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={9} style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>No stocks match. Try loosening a filter.</td></tr>}
          </tbody>
        </table>
      </div>
    </Page>
  )
}
