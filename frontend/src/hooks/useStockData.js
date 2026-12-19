import { useState, useEffect, useCallback, useMemo } from 'react'
import { UNIVERSE } from '../data/universe'
import toast from 'react-hot-toast'
import api, { errorMessage } from '../services/api'

const SYMBOLS = UNIVERSE.map((u) => u.symbol)
const HISTORY_DAYS = 90
const LIVE_REFRESH_MS = 60000 // Finnhub free tier allows ~60 calls/min

// Live quotes come from the Flask /api/stocks routes (Finnhub). If the API key
// is missing, the request fails or the free-tier limit is hit, the app falls
// back to simulated demo prices so it never shows a broken page.
// Price history is always simulated: Finnhub's candle endpoint is paid-only.
function generateStock(meta) {
  const { symbol, base } = meta
  const change = (Math.random() - 0.48) * base * 0.03
  const price = +(base + change).toFixed(2)
  return {
    symbol, price,
    change: +change.toFixed(2),
    changePct: +((change / base) * 100).toFixed(2),
    volume: Math.floor(Math.random() * 50000000) + 5000000,
    high: +(price * 1.015).toFixed(2),
    low: +(price * 0.985).toFixed(2),
  }
}

// Random walk that ends at the stock's base price, so charts match quotes.
function generateChartData(base) {
  const steps = []
  let p = 1
  for (let i = 0; i < HISTORY_DAYS; i++) {
    p *= 1 + (Math.random() - 0.48) * 0.025
    steps.push(p)
  }
  const scale = base / steps[steps.length - 1]
  return steps.map((v, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (HISTORY_DAYS - 1 - i))
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      price: +(v * scale).toFixed(2),
    }
  })
}

export function useStockData() {
  const [stocks, setStocks] = useState([])
  const [chartData, setChartData] = useState({})
  const [watchlist, setWatchlist] = useState([])
  const [portfolio] = useState([
    { symbol: 'AAPL',  shares: 10, avgCost: 175.0 },
    { symbol: 'MSFT',  shares: 5,  avgCost: 390.0 },
    { symbol: 'NVDA',  shares: 3,  avgCost: 820.0 },
    { symbol: 'GOOGL', shares: 8,  avgCost: 165.0 },
  ])
  const [loading, setLoading] = useState(true)
  const [isLive, setIsLive] = useState(false)
  const [fundamentals, setFundamentals] = useState({})

  useEffect(() => {
    const symbols = SYMBOLS.join(',')
    let cancelled = false
    let timer = null
    const charts = {}
    const demo = () => {
      setStocks(UNIVERSE.map(generateStock))
      timer = setInterval(() => setStocks(UNIVERSE.map(generateStock)), 5000)
    }

    async function loadLive() {
      const { data } = await api.get('/stocks/quotes', { params: { symbols } })
      if (!data.quotes?.length) throw new Error('empty')
      return data.quotes.map((q) => ({ ...q, volume: null, high: q.high ?? q.price, low: q.low ?? q.price }))
    }

    async function start() {
      let live = null
      try { live = await loadLive() } catch { /* no key / rate limited / offline → demo data */ }
      if (cancelled) return
      const bySym = Object.fromEntries((live || []).map((q) => [q.symbol, q]))
      UNIVERSE.forEach((u) => { charts[u.symbol] = generateChartData(bySym[u.symbol]?.price ?? u.base) })
      setChartData({ ...charts })
      if (live) {
        setIsLive(true)
        setStocks(live)
        setLoading(false)
        timer = setInterval(async () => {
          try { const next = await loadLive(); if (!cancelled) setStocks(next) } catch { /* keep last good quotes */ }
        }, LIVE_REFRESH_MS)
        try {
          const { data } = await api.get('/stocks/fundamentals', { params: { symbols } })
          if (!cancelled) setFundamentals(Object.fromEntries((data.fundamentals || []).map((f) => [f.symbol, f])))
        } catch { /* keep sample fundamentals */ }
      } else {
        demo()
        setLoading(false)
      }
    }
    start()
    return () => { cancelled = true; clearInterval(timer) }
  }, [])

  // Sample fundamentals, overridden by live values where Finnhub returned them.
  const universe = useMemo(() => UNIVERSE.map((u) => {
    const f = fundamentals[u.symbol] || {}
    return { ...u, mcap: f.mcap ?? u.mcap, pe: f.pe ?? u.pe, div: f.div ?? u.div, beta: f.beta ?? u.beta }
  }), [fundamentals])

  const gainers = [...stocks].sort((a, b) => b.changePct - a.changePct).slice(0, 5)
  const losers  = [...stocks].sort((a, b) => a.changePct - b.changePct).slice(0, 5)

  // The watchlist lives on the server (per account), so it follows the user to any device.
  useEffect(() => {
    let cancelled = false
    api.get('/watchlist')
      .then((r) => { if (!cancelled) setWatchlist(r.data.watchlist.map((w) => w.symbol)) })
      .catch(() => { /* offline: start empty, changes still apply locally */ })
    return () => { cancelled = true }
  }, [])

  // Optimistic updates: change the UI at once, roll back if the server refuses.
  const addToWatchlist = useCallback((s) => {
    setWatchlist((p) => (p.includes(s) ? p : [...p, s]))
    api.post('/watchlist', { symbol: s }).catch((err) => {
      if (err.response?.status === 409) return // already saved on the server
      setWatchlist((p) => p.filter((x) => x !== s))
      toast.error(errorMessage(err))
    })
  }, [])
  const removeFromWatchlist = useCallback((s) => {
    setWatchlist((p) => p.filter((x) => x !== s))
    api.delete(`/watchlist/${encodeURIComponent(s)}`).catch((err) => {
      if (err.response?.status === 404) return
      setWatchlist((p) => (p.includes(s) ? p : [...p, s]))
      toast.error(errorMessage(err))
    })
  }, [])

  return { stocks, chartData, watchlist, portfolio, loading, gainers, losers, addToWatchlist, removeFromWatchlist, symbols: SYMBOLS, isLive, universe }
}
