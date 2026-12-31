import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function FullScreenLoader() {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="min-h-screen flex flex-col gap-4 items-center justify-center px-6" role="status" aria-label="Loading">
      <div className="h-10 w-10 rounded-full border-2 border-indigo-500/30 border-t-indigo-400 animate-spin" />
      {slow && <p className="text-sm text-slate-400 text-center">Waking up the server. This can take up to a minute.</p>}
    </div>
  )
}

export default function ProtectedRoute({ children }) {
  const { user, checking } = useAuth()
  const location = useLocation()
  if (checking) return <FullScreenLoader />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export function PublicOnlyRoute({ children }) {
  const { user, checking } = useAuth()
  if (checking) return <FullScreenLoader />
  return user ? <Navigate to="/" replace /> : children
}
