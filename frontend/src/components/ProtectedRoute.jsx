
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({
  children,
  adminOnly = false,
}) {
  const {
    loading,
    isAuthenticated,
    isAdmin,
  } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center
        justify-center text-violet-600 font-semibold">
        Loading...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/events" replace />
  }

  return children
}
