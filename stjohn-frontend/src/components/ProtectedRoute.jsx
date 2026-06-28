import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ children, requireRole }) {
  const { user, loading } = useAuth()

  // Wait for auth check to complete before deciding
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Optional role guard — pass requireRole="corp_admin" to restrict a route
  if (requireRole) {
    const roleHierarchy = {
      corp_admin: 4,
      division_superintendent: 3,
      division_secretary: 2,
      viewer: 1,
    }
    const userLevel = roleHierarchy[user.role] ?? 0
    const requiredLevel = roleHierarchy[requireRole] ?? 0

    if (userLevel < requiredLevel) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <p className="text-red-600 font-medium">Access denied</p>
            <p className="text-gray-400 text-sm mt-1">
              You do not have permission to view this page.
            </p>
          </div>
        </div>
      )
    }
  }

  return children
}