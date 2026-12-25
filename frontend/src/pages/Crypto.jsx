import { useEffect, useMemo, useState } from 'react'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'
import { Search, ArrowUpDown } from 'lucide-react'
import api from '../services/api'
import { Page, Change, DataBadge, card, inputStyle } from '../components/ui'

const REFRESH_MS = 60000

// Used only when the backend / CoinGecko is unreachable.
const DEMO = [
  ['BTC', 'Bitcoin', 67200, 1320e9], ['ETH', 'Ethereum', 3550, 427e9], ['USDT', 'Tether', 1, 110e9],
  ['BNB', 'BNB', 585, 87e9], ['SOL', 'Solana', 172, 79e9], ['XRP', 'XRP', 0.52, 29e9],
  ['DOGE', 'Dogecoin', 0.15, 22e9], ['ADA', 'Cardano', 0.45, 16e9], ['AVAX', 'Avalanche', 36, 14e9], ['LINK', 'Chainlink', 14.5, 8.5e9],
].map(([symbol, name, price, mcap], i) => {
  let p = price
  const spark = Array.from({ length: 28 }, () => (p *= 1 + (Math.random() - 0.5) * 0.03))
  return { id: symbol, symbol, name, rank: i + 1, price, mcap, volume: mcap * 0.05, change24h: (Math.random() - 0.5) * 8, change7d: (Math.random() - 0.5) * 16, spark, image: null }
})

const money = (v) => (v == null ? '—' : v >= 1 ? `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : `$${v.toPrecision(3)}`)
const big = (v) => (v == null ? '—' : v >= 1e12 ? `$${(v / 1e12).toFixed(2)}T` : v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : `$${(v / 1e6).toFixed(0)}M`)

function Spark({ data, up }) {
  if (!data?.length) return null
  const color = up ? '#10b981' : '#f43f5e'
  const pts = data.map((v, i) => ({ i, v }))
  return (
    <ResponsiveContainer width={110} height={36}>
      <AreaChart data={pts}>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={color} fillOpacity={0.12} dot={false} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export default function Crypto() {
  const [coins, setCoins] = useState(null)
  const [live, setLive] = useState(false)
  const [q, setQ] = useState('')
  const [sort, setSort] = useState({ key: 'rank', dir: 1 })

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const { data } = await api.get('/crypto/markets')
        if (cancelled || !data.coins?.length) return
        setCoins(data.coins); setLive(true)
      } catch {
        if (!cancelled) setCoins((c) => c ?? DEMO)
      }
    }
    load()
    const t = setInterval(load, REFRESH_MS)
    return () => { cancelled = true; clearInterval(t) }
  }, [])

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (coins || [])
      .filter((c) => !term || c.name.toLowerCase().includes(term) || c.symbol.toLowerCase().includes(term))
      .sort((a, b) => ((a[sort.key] ?? 0) - (b[sort.key] ?? 0)) * sort.dir)
  }, [coins, q, sort])

  const top = coins ? [...coins].filter((c) => c.change24h != null).sort((a, b) => b.change24h - a.change24h) : []
  const totalCap = (coins || []).reduce((a, c) => a + (c.mcap || 0), 0)

  const th = (key, label, align = 'right') => (
    <th onClick={() => setSort((s) => ({ key, dir: s.key === key ? -s.dir : key === 'rank' ? 1 : -1 }))}
      style={{ cursor: 'pointer', textAlign: align, padding: '0 12px 12px', color: sort.key === key ? 'var(--accent-soft)' : '#64748b', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>
      {label} <ArrowUpDown size={10} style={{ verticalAlign: 'middle' }} />
    </th>
  )

  return (
    <Page title="Crypto" subtitle="Top coins by market cap with 7-day trend."
      actions={<div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <DataBadge live={live} />
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search coins…" style={{ ...inputStyle, paddingLeft: 32, width: 180 }} />
        </div>
      </div>}>
      {!coins ? (
        <div style={{ ...card, textAlign: 'center', color: '#64748b', padding: 48 }}>Loading crypto markets…</div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div style={card}><div style={{ fontSize: 11, color: '#64748b' }}>Top-{coins.length} market cap</div><div style={{ fontSize: 24, fontWeight: 700, color: '#f1f5f9', marginTop: 6 }}>{big(totalCap)}</div></div>
            {top[0] && <div style={card}><div style={{ fontSize: 11, color: '#64748b' }}>Best 24h</div><div style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginTop: 6 }}>{top[0].symbol} <Change pct={top[0].change24h} /></div></div>}
            {top.length > 1 && <div style={card}><div style={{ fontSize: 11, color: '#64748b' }}>Worst 24h</div><div style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9', marginTop: 6 }}>{top[top.length - 1].symbol} <Change pct={top[top.length - 1].change24h} /></div></div>}
          </div>
          <div style={{ ...card, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
              <thead><tr>{th('rank', '#', 'left')}{th('name', 'Coin', 'left')}{th('price', 'Price')}{th('change24h', '24h')}{th('change7d', '7d')}{th('mcap', 'Market cap')}{th('volume', 'Volume 24h')}<th style={{ color: '#64748b', fontSize: 11, textAlign: 'right', paddingBottom: 12 }}>7d chart</th></tr></thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} style={{ borderTop: '1px solid rgba(var(--a),0.07)' }}>
                    <td style={{ padding: '10px 12px', color: '#64748b', fontSize: 13 }}>{c.rank}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {c.image ? <img src={c.image} alt="" width={24} height={24} loading="lazy" style={{ borderRadius: 99 }} /> : <span style={{ width: 24, height: 24, borderRadius: 99, background: 'rgba(var(--a),0.25)' }} />}
                        <b style={{ color: '#f1f5f9' }}>{c.name}</b><span style={{ color: '#64748b', fontSize: 12 }}>{c.symbol}</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', color: '#f1f5f9', fontSize: 14 }}>{money(c.price)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>{c.change24h != null ? <Change pct={c.change24h} /> : '—'}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>{c.change7d != null ? <Change pct={c.change7d} /> : '—'}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', color: '#cbd5e1', fontSize: 13 }}>{big(c.mcap)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', color: '#cbd5e1', fontSize: 13 }}>{big(c.volume)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}><Spark data={c.spark} up={(c.change7d ?? 0) >= 0} /></td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={8} style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>No coins match “{q}”.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Page>
  )
}
