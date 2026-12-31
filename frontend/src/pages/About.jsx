import { TrendingUp, GitCompare, BellRing, Briefcase, Bitcoin, LayoutGrid } from 'lucide-react'

const card = { background: 'rgba(var(--surface),0.8)', border: '1px solid rgba(var(--a),0.15)', borderRadius: 'var(--radius,16px)', padding: 20 }

const FEATURES = [
  { icon: TrendingUp, title: 'Markets', text: 'Follow stock prices, daily movers and your watchlist.' },
  { icon: GitCompare, title: 'Compare', text: 'Put up to three stocks side by side.' },
  { icon: LayoutGrid, title: 'Screener and heatmap', text: 'Filter stocks and see the market by sector.' },
  { icon: Bitcoin, title: 'Crypto', text: 'Top coins by market cap with their recent trend.' },
  { icon: Briefcase, title: 'Portfolio', text: 'See the value and return of your holdings.' },
  { icon: BellRing, title: 'Price alerts', text: 'Get notified when a stock crosses your target.' },
]

export default function About() {
  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold">About StockVision</h1>
        <p className="text-sm text-slate-400 mt-1">A stock and crypto dashboard for tracking, comparing and watching the market.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} style={card} className="flex gap-3">
            <Icon size={20} color="var(--accent-soft)" className="shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold text-sm">{title}</p>
              <p className="text-[13px] text-slate-400 mt-0.5">{text}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Quotes are live when the data provider is available and are labelled Demo otherwise. Price history is simulated.
        This is an educational project, not financial advice.
      </p>
    </div>
  )
}
