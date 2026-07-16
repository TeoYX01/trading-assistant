import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import axios from 'axios'

interface User {
  id: number
  email: string
  futu_host: string
  futu_port: number
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

const TOKEN_KEY = 'ta_token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<User | null>(null)

  const applyToken = useCallback(async (t: string) => {
    localStorage.setItem(TOKEN_KEY, t)
    setToken(t)
    const res = await axios.get('/api/me', { headers: { Authorization: `Bearer ${t}` } })
    setUser(res.data)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await axios.post('/api/auth/login', { email, password })
    await applyToken(res.data.access_token)
  }, [applyToken])

  const register = useCallback(async (email: string, password: string) => {
    const res = await axios.post('/api/auth/register', { email, password })
    await applyToken(res.data.access_token)
  }, [applyToken])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  // Restore user from stored token on mount
  useState(() => {
    if (token && !user) {
      applyToken(token).catch(logout)
    }
  })

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
