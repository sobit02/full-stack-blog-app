import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { jwtDecode } from 'jwt-decode'

// Context shares the current session with Navbar, protected routes, and page components.
const AuthContext = createContext(null)

function decodeSession(token) {
  if (!token) return null
  try {
    const decoded = jwtDecode(token)
    // The API issues exp claims; reject expired tokens before treating the user as signed in.
    if (!decoded.id || !decoded.exp || decoded.exp * 1000 <= Date.now()) return null
    return decoded
  } catch {
    // A malformed token must never crash the entire React application.
    return null
  }
}

export function AuthProvider({ children }) {
  // Read the persisted token once when the provider mounts.
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const user = useMemo(() => decodeSession(token), [token])
  const isAuthenticated = Boolean(token && user)

  // Remove stale or malformed tokens so route guards and the UI stay in sync.
  useEffect(() => {
    if (token && !user) {
      // A decoded-invalid token never authenticates the UI; remove its stale storage entry.
      localStorage.removeItem('token')
      return undefined
    }

    // Schedule logout at the JWT expiry time so an open tab does not keep stale access.
    if (user?.exp) {
      const remainingMs = Math.max(0, user.exp * 1000 - Date.now())
      const expiryTimer = window.setTimeout(() => {
        localStorage.removeItem('token')
        setToken(null)
      }, remainingMs)
      return () => window.clearTimeout(expiryTimer)
    }
    return undefined
  }, [token, user])

  // Persist a newly issued token and update React state in the same operation.
  function login(newToken) {
    const decoded = decodeSession(newToken)
    if (!decoded) throw new Error('The server returned an invalid or expired token')
    localStorage.setItem('token', newToken)
    setToken(newToken)
  }

  // Clear both persistent and in-memory authentication state on logout.
  function logout() {
    localStorage.removeItem('token')
    setToken(null)
  }

  // Expose a stable, small authentication interface to the rest of the application.
  return (
    <AuthContext.Provider value={{ token: isAuthenticated ? token : null, user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook keeps context access concise and catches accidental use outside the provider.
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}

export { AuthContext }
