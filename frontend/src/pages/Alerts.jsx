import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { BellRing, Trash2, ArrowUp, ArrowDown } from 'lucide-react'
import { UNIVERSE } from '../data/universe'
import { Page, card, inputStyle, primaryBtn } from '../components/ui'

const KEY = 'stockvision.alerts.v1'

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}

// Mounted once in AppLayout so alerts fire on any page, not only this one.
export function useAlerts(stocks) {
  const [alerts, setAlerts] = useState(load)
  const fired = useRef(new Set())

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(alerts)) } catch { /* storage unavailable */ } }, [alerts])

  useEffect(() => {
    if (!stocks.length) return
    const quote = Object.fromEntries(stocks.map((s) => [s.symbol, s.price]))
    alerts.forEach((a) => {
      const p = quote[a.symbol]
      if (a.triggeredAt || p === undefined || fired.current.has(a.id)) return
      if ((a.dir === 'above' && p >= a.price) || (a.dir === 'below' && p <= a.price)) {
        fired.current.add(a.id)
        toast.success(`${a.symbol} is ${a.dir} $${a.price.toFixed(2)} (now $${p.toFixed(2)})`, { icon: '🔔', duration: 7000 })
        setAlerts((prev) => prev.map((x) => (x.id === a.id ? { ...x, triggeredAt: Date.now() } : x)))
      }
    })
  }, [stocks, alerts])

  const add = (symbol, dir, price) => setAlerts((p) => [...p, { id: crypto.randomUUID(), symbol, dir, price, created: Date.now() }])
  const remove = (id) => setAlerts((p) => p.filter((a) => a.id !== id))
  return { alerts, add, remove }
}

export default function Alerts({ stocks = [], alerts, onAdd, onRemove }) {
  const [symbol, setSymbol] = useState('AAPL')
  const [dir, setDir] = useState('above')
  const [price, setPrice] = useState('')
  const quote = Object.fromEntries(stocks.map((s) => [s.symbol, s.price]))

  function submit(e) {
    e.preventDefault()
    const n = parseFloat(price)
    if (!Number.isFinite(n) || n <= 0) return toast.error('Enter a valid target price.')
    onAdd(symbol, dir, n)
    setPrice('')
    toast.success(`Alert set: ${symbol} ${dir} $${n.toFixed(2)}`)
  }

  const active = alerts.filter((a) => !a.triggeredAt)
  const done = alerts.filter((a) => a.triggeredAt)

  const Row = ({ a }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 4px', borderTop: '1px solid rgba(99,102,241,0.08)' }}>
      {a.dir === 'above' ? <ArrowUp size={16} color="#10b981" /> : <ArrowDown size={16} color="#f43f5e" />}
      <b style={{ color: '#f1f5f9', width: 56 }}>{a.symbol}</b>
      <span style={{ color: '#94a3b8', fontSize: 13, flex: 1 }}>{a.dir} ${a.price.toFixed(2)}{quote[a.symbol] && !a.triggeredAt && <> · now ${quote[a.symbol].toFixed(2)}</>}</span>
      {a.triggeredAt && <span style={{ fontSize: 11, color: '#10b981' }}>Triggered</span>}
      <button aria-label="Delete alert" onClick={() => onRemove(a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><Trash2 size={15} /></button>
    </div>
  )

  return (
    <Page title="Price alerts" subtitle="Get notified in-app when a stock crosses your target. Alerts are saved in this browser.">
      <form onSubmit={submit} style={{ ...card, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <BellRing size={20} color="#818cf8" />
        <select value={symbol} onChange={(e) => setSymbol(e.target.value)} style={inputStyle}>{UNIVERSE.map((u) => <option key={u.symbol} value={u.symbol}>{u.symbol} — {u.name}</option>)}</select>
        <select value={dir} onChange={(e) => setDir(e.target.value)} style={inputStyle}><option value="above">goes above</option><option value="below">drops below</option></select>
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder={quote[symbol] ? `e.g. ${quote[symbol].toFixed(2)}` : 'Target price'} inputMode="decimal" style={{ ...inputStyle, width: 140 }} />
        <button type="submit" style={primaryBtn}>Create alert</button>
      </form>

      <div style={card}>
        <div style={{ fontWeight: 600, color: '#f1f5f9', marginBottom: 6 }}>Active ({active.length})</div>
        {active.length === 0 && <p style={{ color: '#64748b', fontSize: 13, padding: '12px 4px' }}>No active alerts yet.</p>}
        {active.map((a) => <Row key={a.id} a={a} />)}
      </div>
      {done.length > 0 && (
        <div style={card}>
          <div style={{ fontWeight: 600, color: '#f1f5f9', marginBottom: 6 }}>Triggered ({done.length})</div>
          {done.map((a) => <Row key={a.id} a={a} />)}
        </div>
      )}
    </Page>
  )
}
