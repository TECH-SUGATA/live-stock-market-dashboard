import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { BellRing, BellOff, Trash2, ArrowUp, ArrowDown, Smartphone } from 'lucide-react'
import api, { errorMessage } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { getPushToken, pushConfigured, pushSupported } from '../services/firebase'
import { UNIVERSE } from '../data/universe'
import { Page, card, inputStyle, primaryBtn } from '../components/ui'

// Mounted once in AppLayout so alerts are checked on any page, not only this one.
// Alerts are stored on the server (per account); the open page also toasts instantly.
export function useAlerts(stocks) {
  const [alerts, setAlerts] = useState([])
  const fired = useRef(new Set())

  useEffect(() => {
    let cancelled = false
    api.get('/alerts').then((r) => { if (!cancelled) setAlerts(r.data.alerts) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!stocks.length) return
    const quote = Object.fromEntries(stocks.map((s) => [s.symbol, s.price]))
    alerts.forEach((a) => {
      const p = quote[a.symbol]
      if (a.triggeredAt || p === undefined || fired.current.has(a.id)) return
      if ((a.dir === 'above' && p >= a.price) || (a.dir === 'below' && p <= a.price)) {
        fired.current.add(a.id)
        toast.success(`${a.symbol} is ${a.dir} $${a.price.toFixed(2)} (now $${p.toFixed(2)})`, { icon: '🔔', duration: 7000 })
        setAlerts((prev) => prev.map((x) => (x.id === a.id ? { ...x, triggeredAt: new Date().toISOString() } : x)))
        api.post(`/alerts/${a.id}/trigger`).catch(() => {}) // stop the server notifying again
      }
    })
  }, [stocks, alerts])

  const add = useCallback(async (symbol, dir, price) => {
    const r = await api.post('/alerts', { symbol, dir, price })
    setAlerts((p) => [...p, r.data.alert])
  }, [])
  const remove = useCallback(async (id) => {
    await api.delete(`/alerts/${id}`)
    setAlerts((p) => p.filter((a) => a.id !== id))
  }, [])
  return { alerts, add, remove }
}

export default function Alerts({ stocks = [], alerts, onAdd, onRemove }) {
  const [symbol, setSymbol] = useState('AAPL')
  const [dir, setDir] = useState('above')
  const [price, setPrice] = useState('')
  const quote = Object.fromEntries(stocks.map((s) => [s.symbol, s.price]))

  async function submit(e) {
    e.preventDefault()
    const n = parseFloat(price)
    if (!Number.isFinite(n) || n <= 0) return toast.error('Enter a valid target price.')
    try {
      await onAdd(symbol, dir, n)
      setPrice('')
      toast.success(`Alert set: ${symbol} ${dir} $${n.toFixed(2)}`)
    } catch (err) { toast.error(errorMessage(err)) }
  }

  async function remove(id) {
    try { await onRemove(id) } catch (err) { toast.error(errorMessage(err)) }
  }

  const active = alerts.filter((a) => !a.triggeredAt)
  const done = alerts.filter((a) => a.triggeredAt)

  const Row = ({ a }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 4px', borderTop: '1px solid rgba(var(--a),0.08)' }}>
      {a.dir === 'above' ? <ArrowUp size={16} color="#10b981" /> : <ArrowDown size={16} color="#f43f5e" />}
      <b style={{ color: '#f1f5f9', width: 56 }}>{a.symbol}</b>
      <span style={{ color: '#94a3b8', fontSize: 13, flex: 1 }}>{a.dir} ${a.price.toFixed(2)}{quote[a.symbol] && !a.triggeredAt && <> · now ${quote[a.symbol].toFixed(2)}</>}</span>
      {a.triggeredAt && <span style={{ fontSize: 11, color: '#10b981' }}>Triggered</span>}
      <button aria-label="Delete alert" onClick={() => remove(a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><Trash2 size={15} /></button>
    </div>
  )

  return (
    <Page title="Price alerts" subtitle="Get notified when a stock crosses your target. Alerts are saved to your account and follow you to any device.">
      <PushCard />
      <form onSubmit={submit} style={{ ...card, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <BellRing size={20} color="var(--accent-soft)" />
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

const PUSH_KEY = 'stockvision.pushToken'
const readToken = () => { try { return localStorage.getItem(PUSH_KEY) } catch { return null } }
const writeToken = (t) => { try { t ? localStorage.setItem(PUSH_KEY, t) : localStorage.removeItem(PUSH_KEY) } catch { /* private mode */ } }

// Opt-in browser push, so alerts reach the user even when StockVision is closed.
function PushCard() {
  const { features } = useAuth()
  const [token, setToken] = useState(readToken)
  const [busy, setBusy] = useState(false)
  if (!features.push || !pushConfigured) return null
  const blocked = typeof Notification !== 'undefined' && Notification.permission === 'denied'

  async function enable() {
    setBusy(true)
    try {
      const t = await getPushToken()
      await api.post('/push/register', { token: t })
      writeToken(t); setToken(t)
      toast.success('Push notifications enabled on this device.')
    } catch (err) { toast.error(err.response ? errorMessage(err) : err.message) }
    finally { setBusy(false) }
  }
  async function disable() {
    setBusy(true)
    try {
      await api.delete('/push/register', { data: { token } })
      writeToken(null); setToken(null)
      toast.success('Push notifications turned off for this device.')
    } catch (err) { toast.error(errorMessage(err)) }
    finally { setBusy(false) }
  }

  return (
    <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
      <Smartphone size={20} color={token ? '#10b981' : 'var(--accent-soft)'} />
      <div style={{ flex: 1, minWidth: 220 }}>
        <div style={{ color: '#f1f5f9', fontWeight: 600, fontSize: 14 }}>Push notifications {token ? 'are on' : ''}</div>
        <div style={{ color: '#64748b', fontSize: 12 }}>
          {!pushSupported() ? 'This browser does not support push notifications (on iPhone, add StockVision to your Home Screen first).'
            : blocked ? 'Notifications are blocked for this site in your browser settings.'
            : 'Get an alert on this device even when StockVision is closed.'}
        </div>
      </div>
      {token
        ? <button onClick={disable} disabled={busy} style={{ ...inputStyle, cursor: 'pointer', display: 'flex', gap: 6, alignItems: 'center' }}><BellOff size={14} /> Turn off</button>
        : <button onClick={enable} disabled={busy || !pushSupported() || blocked} style={{ ...primaryBtn, opacity: busy || !pushSupported() || blocked ? 0.5 : 1 }}>{busy ? 'Enabling…' : 'Enable push'}</button>}
    </div>
  )
}
