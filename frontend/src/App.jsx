import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import Navbar from "./components/Navbar"
import Sidebar from "./components/Sidebar"
import MarketTicker from './components/MarketTicker'
import Dashboard from './pages/Dashboard'
import Markets from './pages/Markets'
import Portfolio from './pages/Portfolio'
import Watchlist from './pages/Watchlist'
import Analytics from './pages/Analytics'
import Compare from './pages/Compare'
import Screener from './pages/Screener'
import Heatmap from './pages/Heatmap'
import Alerts, { useAlerts } from './pages/Alerts'
import Developer from './pages/Developer'
import About from './pages/About'
import Crypto from './pages/Crypto'
import { MobileHeader, BottomNav } from './components/MobileShell'
import { useIsMobile } from './hooks/useIsMobile'
import CommandPalette from './components/CommandPalette'
import { useStockData } from './hooks/useStockData'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute, { PublicOnlyRoute } from './components/ProtectedRoute'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [searchOpen, setSearchOpen] = useState(false)
  const data = useStockData()
  const alerts = useAlerts(data.stocks)
  const isMobile = useIsMobile()

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-void, #080d1e)' }}>
      {!isMobile && <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />}
      <motion.div
        initial={false}
        animate={{ paddingLeft: isMobile ? '0px' : sidebarOpen ? '272px' : '88px' }}
        transition={{ type: 'spring', damping: 28, stiffness: 350 }}
        className="min-h-screen flex flex-col"
      >
        {isMobile
          ? <MobileHeader isLive={data.isLive} onSearch={() => setSearchOpen(true)} />
          : <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} onSearch={() => setSearchOpen(true)} />}
        <CommandPalette open={searchOpen} setOpen={setSearchOpen} stocks={data.stocks} onWatch={data.addToWatchlist} />
        <div style={{ paddingTop: isMobile ? 0 : '72px' }}>
          <MarketTicker stocks={data.stocks} />
        </div>
        <main className={isMobile ? 'flex-1 min-w-0 px-4 pt-4' : 'flex-1 px-5 py-6'}
          style={isMobile ? { paddingBottom: 'calc(88px + env(safe-area-inset-bottom))' } : undefined}>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Dashboard stocks={data.stocks} gainers={data.gainers} losers={data.losers} watchlist={data.watchlist} portfolio={data.portfolio} loading={data.loading} chartData={data.chartData} addToWatchlist={data.addToWatchlist} removeFromWatchlist={data.removeFromWatchlist} />} />
              <Route path="/markets" element={<Markets stocks={data.stocks} loading={data.loading} chartData={data.chartData} />} />
              <Route path="/portfolio" element={<Portfolio portfolio={data.portfolio} />} />
              <Route path="/watchlist" element={<Watchlist watchlist={data.watchlist} stocks={data.stocks} chartData={data.chartData} onAdd={data.addToWatchlist} onRemove={data.removeFromWatchlist} />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/compare" element={<Compare stocks={data.stocks} chartData={data.chartData} universe={data.universe} isLive={data.isLive} />} />
              <Route path="/screener" element={<Screener stocks={data.stocks} watchlist={data.watchlist} onAdd={data.addToWatchlist} universe={data.universe} isLive={data.isLive} />} />
              <Route path="/heatmap" element={<Heatmap stocks={data.stocks} universe={data.universe} isLive={data.isLive} />} />
              <Route path="/alerts" element={<Alerts stocks={data.stocks} alerts={alerts.alerts} onAdd={alerts.add} onRemove={alerts.remove} />} />
              <Route path="/crypto" element={<Crypto />} />
              <Route path="/about" element={<About />} />
              <Route path="/developer" element={<Developer />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </main>
      </motion.div>
      {isMobile && <BottomNav />}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ style: { background: 'rgba(var(--bar),0.97)', border: '1px solid rgba(var(--a),0.25)', color: '#f1f5f9', fontSize: '13px' } }} />
        <Routes>
          <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
          <Route path="/signup" element={<PublicOnlyRoute><Signup /></PublicOnlyRoute>} />
          <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/*" element={<ProtectedRoute><AppLayout /></ProtectedRoute>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
