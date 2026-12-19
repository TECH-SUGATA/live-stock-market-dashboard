import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { Plus, X, Trophy } from 'lucide-react'
import { UNIVERSE as SAMPLE } from '../data/universe'
import { Page, Change, DataBadge, card, tooltipStyle, inputStyle, fmtMcap } from '../components/ui'

const COLORS = ['#6366f1', '#06b6d4', '#f59e0b']
const RANGES = [{ l: '1M', d: 30 }, { l: '2M', d: 60 }, { l: '3M', d: 90 }]
const MAX = 3

function returnOver(series, days) {
  const s = series.slice(-days)
  return s.length > 1 ? ((s[s.length - 1].price / s[0].price) - 1) * 100 : 0
}
function volatility(series, days) {
  const s = series.slice(-days)
  const r = s.slice(1).map((p, i) => Math.log(p.price / s[i].price))
  const m = r.reduce((a, b) => a + b, 0) / (r.length || 1)
  const v = r.reduce((a, b) => a + (b - m) ** 2, 0) / (r.length || 1)
  return Math.sqrt(v) * Math.sqrt(252) * 100
}

// Simple transparent heuristic: momentum minus risk, valuation and beta penalties.
function score(row) {
  const mom = Math.max(-20, Math.min(20, row.ret)) * 1.5
  const val = -Math.min(row.meta.pe, 100) * 0.25
  const risk = -row.vol * 0.3 - row.meta.beta * 5
  return Math.round(50 + mom + val + risk + row.meta.div * 2)
}

export default function Compare({ stocks = [], chartData = {}, universe = SAMPLE, isLive = false }) {
  const BY_SYMBOL = useMemo(() => Object.fromEntries(universe.map((u) => [u.symbol, u])), [universe])
  const [params, setParams] = useSearchParams()
  const [range, setRange] = useState(90)
  const [q, setQ] = useState('')

  const selected = useMemo(
    () => (params.get('symbols') || 'AAPL,MSFT').split(',').filter((s) => BY_SYMBOL[s]).slice(0, MAX),
    [params],
  )
  const setSelected = (list) => setParams(list.length ? { symbols: list.join(',') } : {}, { replace: true })

  const quote = useMemo(() => Object.fromEntries(stocks.map((s) => [s.symbol, s])), [stocks])

  const rows = selected.map((sym, i) => {
    const series = chartData[sym] || []
    const meta = BY_SYMBOL[sym]
    const r = { sym, meta, color: COLORS[i], quote: quote[sym], ret: returnOver(series, range), vol: volatility(series, range) }
    r.score = score(r)
    return r
  })

  const chart = useMemo(() => {
    const first = chartData[selected[0]] || []
    const n = Math.min(range, first.length)
    return Array.from({ length: n }, (_, i) => {
      const point = { date: first[first.length - n + i]?.date }
      selected.forEach((sym) => {
        const s = (chartData[sym] || []).slice(-range)
        if (s.length) point[sym] = +(((s[i]?.price ?? s[0].price) / s[0].price - 1) * 100).toFixed(2)
      })
      return point
    })
  }, [chartData, selected, range])

  const matches = q.trim()
    ? universe.filter((u) => !selected.includes(u.symbol) && (u.symbol.toLowerCase().includes(q.toLowerCase()) || u.name.toLowerCase().includes(q.toLowerCase()))).slice(0, 6)
    : []

  const best = (fn, dir = 'max') => {
    if (rows.length < 2) return null
    const vals = rows.map(fn)
    return dir === 'max' ? Math.max(...vals) : Math.min(...vals)
  }

  const METRICS = [
    { label: 'Price', get: (r) => r.quote?.price ?? 0, fmt: (v) => `$${v.toFixed(2)}` },
    { label: 'Today', get: (r) => r.quote?.changePct ?? 0, fmt: (v) => <Change pct={v} />, best: 'max' },
    { label: `${RANGES.find((x) => x.d === range).l} return`, get: (r) => r.ret, fmt: (v) => <Change pct={v} />, best: 'max' },
    { label: 'Volatility (ann.)', get: (r) => r.vol, fmt: (v) => `${v.toFixed(1)}%`, best: 'min' },
    { label: 'Market cap', get: (r) => r.meta.mcap, fmt: fmtMcap, best: 'max' },
    { label: 'P/E ratio', get: (r) => r.meta.pe, fmt: (v) => v.toFixed(1), best: 'min' },
    { label: 'Dividend yield', get: (r) => r.meta.div, fmt: (v) => `${v.toFixed(2)}%`, best: 'max' },
    { label: 'Beta', get: (r) => r.meta.beta, fmt: (v) => v.toFixed(2), best: 'min' },
    { label: 'Sector', get: (r) => r.meta.sector, fmt: (v) => v },
    { label: 'StockVision score', get: (r) => r.score, fmt: (v) => `${v}/100`, best: 'max' },
  ]

  const winner = rows.length > 1 ? [...rows].sort((a, b) => b.score - a.score)[0] : null

  return (
    <Page title="Compare stocks" subtitle="Search and compare up to three stocks side by side. Share the page URL to share the comparison." actions={<DataBadge live={isLive} />}>
      <div style={{ ...card, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        {rows.map((r) => (
          <span key={r.sym} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 12px', borderRadius: 999, background: `${r.color}22`, border: `1px solid ${r.color}66`, color: '#f1f5f9', fontSize: 13, fontWeight: 600 }}>
            <i style={{ width: 8, height: 8, borderRadius: 99, background: r.color }} />{r.sym}
            <button aria-label={`Remove ${r.sym}`} onClick={() => setSelected(selected.filter((s) => s !== r.sym))} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex' }}><X size={14} /></button>
          </span>
        ))}
        {selected.length < MAX && (
          <div style={{ position: 'relative' }}>
            <Plus size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Add a stock…" style={{ ...inputStyle, paddingLeft: 30, width: 200 }} />
            {matches.length > 0 && (
              <div style={{ position: 'absolute', top: '110%', left: 0, width: 280, zIndex: 20, background: 'rgba(8,13,30,0.99)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12, padding: 6 }}>
                {matches.map((u) => (
                  <button key={u.symbol} onClick={() => { setSelected([...selected, u.symbol]); setQ('') }}
                    style={{ display: 'flex', width: '100%', gap: 10, padding: '8px 10px', background: 'none', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#e2e8f0', fontSize: 13, textAlign: 'left' }}>
                    <b style={{ width: 48 }}>{u.symbol}</b><span style={{ color: '#94a3b8' }}>{u.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          {RANGES.map((x) => (
            <button key={x.d} onClick={() => setRange(x.d)}
              style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid rgba(99,102,241,0.25)', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: range === x.d ? 'rgba(99,102,241,0.3)' : 'transparent', color: range === x.d ? '#fff' : '#94a3b8' }}>{x.l}</button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div style={{ ...card, textAlign: 'center', color: '#64748b', padding: 48 }}>Pick at least one stock to start comparing.</div>
      ) : (
        <>
          <div style={card}>
            <div style={{ fontFamily: 'DM Sans', fontWeight: 600, fontSize: 15, color: '#f1f5f9', marginBottom: 4 }}>Performance, rebased to 0%</div>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>Price history is simulated (live history needs a paid data plan) — useful for comparing relative movement over the same window.</div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chart}>
                <CartesianGrid stroke="rgba(99,102,241,0.08)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={32} />
                <YAxis tick={{ fill: '#475569', fontSize: 10 }} tickLine={false} axisLine={false} unit="%" />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v}%`} />
                <Legend wrapperStyle={{ fontFamily: 'DM Sans', fontSize: 12 }} />
                {rows.map((r) => <Line key={r.sym} type="monotone" dataKey={r.sym} stroke={r.color} strokeWidth={2.2} dot={false} />)}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div style={{ ...card, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 480 }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '0 12px 12px', color: '#64748b', fontSize: 11 }}>Metric</th>
                  {rows.map((r) => (
                    <th key={r.sym} style={{ textAlign: 'right', padding: '0 12px 12px' }}>
                      <div style={{ color: r.color, fontWeight: 700, fontSize: 15 }}>{r.sym}</div>
                      <div style={{ color: '#64748b', fontSize: 11, fontWeight: 400 }}>{r.meta.name}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {METRICS.map((m) => {
                  const b = m.best ? best(m.get, m.best === 'max' ? 'max' : 'min') : null
                  return (
                    <tr key={m.label} style={{ borderTop: '1px solid rgba(99,102,241,0.08)' }}>
                      <td style={{ padding: '11px 12px', color: '#94a3b8', fontSize: 13 }}>{m.label}</td>
                      {rows.map((r) => {
                        const v = m.get(r)
                        const isBest = b !== null && v === b
                        return (
                          <td key={r.sym} style={{ padding: '11px 12px', textAlign: 'right', fontSize: 14, color: '#f1f5f9', fontWeight: isBest ? 700 : 500, background: isBest ? 'rgba(16,185,129,0.09)' : 'transparent' }}>
                            {m.fmt(v)}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p style={{ fontSize: 11, color: '#64748b', marginTop: 12 }}>Green cells mark the strongest value per row. The StockVision score is a simple heuristic (momentum, valuation, volatility, beta, dividend) — a screening aid, not investment advice.</p>
          </div>

          {winner && (
            <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 14, borderColor: 'rgba(245,158,11,0.35)' }}>
              <Trophy size={22} color="#f59e0b" />
              <div style={{ fontSize: 14, color: '#e2e8f0' }}>
                <b style={{ color: winner.color }}>{winner.sym}</b> scores highest in this comparison ({winner.score}/100) over the selected window.
              </div>
            </div>
          )}
        </>
      )}
    </Page>
  )
}
