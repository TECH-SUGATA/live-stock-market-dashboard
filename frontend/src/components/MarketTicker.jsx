import { TrendingUp, TrendingDown } from 'lucide-react'

// Shows the same quotes as the rest of the app (live or demo), so the ticker
// can never disagree with the dashboard.
export default function MarketTicker({ stocks = [] }) {
  const tickers = stocks.slice(0, 12).map((s) => ({ symbol: s.symbol, price: s.price, change: s.changePct }))

  const doubled = [...tickers, ...tickers]

  return (
    <div style={{
      background: 'rgba(8,13,30,0.95)',
      borderBottom: '1px solid rgba(99,102,241,0.12)',
      overflow: 'hidden', height: 40,
      display: 'flex', alignItems: 'center',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center',
        animation: 'ticker-scroll 40s linear infinite',
        whiteSpace: 'nowrap',
      }}>
        {doubled.map((t, i) => (
          <span key={i} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '0 24px', fontFamily: 'DM Sans', fontSize: 12,
            borderRight: '1px solid rgba(99,102,241,0.1)',
          }}>
            <span style={{ color: '#94a3b8', fontWeight: 600 }}>{t.symbol}</span>
            <span style={{ color: '#f1f5f9', fontWeight: 500 }}>${t.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <span style={{ color: t.change >= 0 ? '#10b981' : '#f43f5e', display: 'flex', alignItems: 'center', gap: 2 }}>
              {t.change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {t.change >= 0 ? '+' : ''}{t.change.toFixed(2)}%
            </span>
          </span>
        ))}
      </div>
      <style>{`
        @keyframes ticker-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}
