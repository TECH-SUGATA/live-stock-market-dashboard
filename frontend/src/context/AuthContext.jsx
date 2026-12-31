import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../services/api'
import { firebaseConfigured, signInWithGoogle } from '../services/firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)
  // Which optional features the server has enabled (Google sign-in, push).
  const [features, setFeatures] = useState({ googleSignIn: false, push: false })

  // Restore the session from the httpOnly cookie on first load.
  useEffect(() => {
    let stopped = false
    let timer
    // Only a 401 means "signed out". A sleeping server (timeout, 502, no reply) is
    // retried, so people are not sent to the login page while it wakes up.
    const restore = (attempt) => api.get('/auth/me')
      .then((r) => { if (!stopped) { setUser(r.data.user); setChecking(false) } })
      .catch((err) => {
        if (stopped) return
        const status = err.response?.status
        if ((!status || status >= 500) && attempt < 5) timer = setTimeout(() => restore(attempt + 1), 3000)
        else { setUser(null); setChecking(false) }
      })
    restore(0)
    api.get('/auth/config').then((r) => setFeatures(r.data)).catch(() => {})
    return () => { stopped = true; clearTimeout(timer) }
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

  const loginWithGoogle = useCallback(async (remember = true) => {
    const idToken = await signInWithGoogle()
    const r = await api.post('/auth/google', { idToken, remember })
    setUser(r.data.user)
    return r.data.user
  }, [])

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout') } finally { setUser(null) }
  }, [])

  const googleAvailable = firebaseConfigured && features.googleSignIn
  return (
    <AuthContext.Provider value={{ user, checking, features, googleAvailable, login, register, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
