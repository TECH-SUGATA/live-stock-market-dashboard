import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  // Restore the session from the httpOnly cookie on first load.
  useEffect(() => {
    api.get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false))
  }, [])

  const login = useCallback(async (email, password, remember) => {
    const r = await api.post('/auth/login', { email, password, remember })
    setUser(r.data.user)
    return r.data.user
  }, [])

  const register = useCallback(async (name, email, password) => {
    const r = await api.post('/auth/register', { name, email, password })
    setUser(r.data.user)
    return r.data.user
  }, [])

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout') } finally { setUser(null) }
  }, [])

  return (
    <AuthContext.Provider value={{ user, checking, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
