import { createContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../api/auth'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Load user from localStorage on first render
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  // On mount, verify token is still valid
  useEffect(() => {
    if (token) {
      authApi.getMe()
        .then((me) => {
          setUser(me)
          localStorage.setItem('user', JSON.stringify(me))
        })
        .catch(() => {
          // Token invalid — clear everything
          logout()
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await authApi.login(email, password)
    localStorage.setItem('token', data.access_token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setToken(data.access_token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  // Role helpers — use these in components to show/hide UI
  const isCorpAdmin = user?.role === 'corp_admin'
  const isSuperintendentOrAbove = ['corp_admin', 'division_superintendent'].includes(user?.role)
  const isSecretaryOrAbove = ['corp_admin', 'division_superintendent', 'division_secretary'].includes(user?.role)

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      logout,
      isCorpAdmin,
      isSuperintendentOrAbove,
      isSecretaryOrAbove,
    }}>
      {children}
    </AuthContext.Provider>
  )
}