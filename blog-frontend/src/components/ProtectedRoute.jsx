import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Protected pages are rendered only while a decoded, unexpired session is available.
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}
