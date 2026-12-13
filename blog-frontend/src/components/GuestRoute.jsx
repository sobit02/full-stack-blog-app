import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Signed-in users should not revisit login or registration forms.
export default function GuestRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/" replace /> : children
}
