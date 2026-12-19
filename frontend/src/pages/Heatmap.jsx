import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { UNIVERSE as SAMPLE, SECTORS, SECTOR_COLORS } from '../data/universe'
import { Page, Change, DataBadge, card } from '../components/ui'

// Diverging green/red scale, clamped at ±3%.
function tint(pct) {
  const t = Math.min(Math.abs(pct) / 3, 1)
  const a = 0.22 + t * 0.6
  return pct >= 0 ? `rgba(16,185,129,${a})` : `rgba(244,63,94,${a})`
}

export default function Heatmap({ stocks = [], universe = SAMPLE, isLive = false }) {
  const navigate = useNavigate()
  const quote = useMemo(() => Object.fromEntries(stocks.map((s) => [s.symbol, s])), [stocks])

  const sectors = SECTORS.map((name) => {
    const members = universe.filter((u) => u.sector === name).sort((a, b) => b.mcap - a.mcap)
    const total = members.reduce((a, b) => a + b.mcap, 0)
    const wAvg = members.reduce((a, b) => a + (quote[b.symbol]?.changePct ?? 0) * b.mcap, 0) / total
    return { name, members, total, wAvg }
  }).sort((a, b) => b.total - a.total)

  const advancers = stocks.filter((s) => s.changePct >= 0).length

  return (
    <Page title="Market heatmap" subtitle="Tile size = market cap · colour = today's move. Click a tile to compare." actions={<DataBadge live={isLive} />}>
      <div style={{ ...card, display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <div><div style={{ fontSize: 11, color: '#64748b' }}>Breadth</div><div style={{ fontSize: 22, fontWeight: 700, color: '#f1f5f9' }}>{advancers} up · {stocks.length - advancers} down</div></div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: '#64748b' }}>
          −3% <span style={{ width: 120, height: 8, borderRadius: 99, background: 'linear-gradient(90deg, rgba(244,63,94,.85), rgba(40,48,80,.5), rgba(16,185,129,.85))' }} /> +3%
        </div>
      </div>

      {sectors.map((s) => (
        <div key={s.name} style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, alignItems: 'center' }}>
            <span style={{ fontWeight: 700, color: SECTOR_COLORS[s.name], fontSize: 14 }}>{s.name}</span>
            <Change pct={s.wAvg} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {s.members.map((u) => {
              const pct = quote[u.symbol]?.changePct ?? 0
              return (
                <button key={u.symbol} onClick={() => navigate(`/compare?symbols=${u.symbol}`)}
                  title={`${u.name} · ${pct.toFixed(2)}%`}
                  style={{ flexGrow: u.mcap, flexBasis: Math.max(86, (u.mcap / s.total) * 700), minHeight: 84, borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)', background: tint(pct), cursor: 'pointer', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, transition: 'transform .15s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.03)')} onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}>
                  <b style={{ fontSize: 15 }}>{u.symbol}</b>
                  <span style={{ fontSize: 12, opacity: 0.9 }}>{pct >= 0 ? '+' : ''}{pct.toFixed(2)}%</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </Page>
  )
}
