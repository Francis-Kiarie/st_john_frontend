import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'   // ← add this

const Soon = ({ name }) => (
  <div className="text-center py-20 text-gray-400">
    <p className="text-lg font-medium">{name}</p>
    <p className="text-sm mt-1">Coming soon</p>
  </div>
)

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={
        user ? <Navigate to="/" replace /> : <Login />
      } />

      <Route path="/" element={
        <ProtectedRoute>
          <Layout><Dashboard /></Layout>   {/* ← swap Soon for Dashboard */}
        </ProtectedRoute>
      } />

      <Route path="/members" element={
        <ProtectedRoute>
          <Layout><Soon name="Member List" /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/members/new" element={
        <ProtectedRoute requireRole="division_secretary">
          <Layout><Soon name="Register Member" /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/members/:id" element={
        <ProtectedRoute>
          <Layout><Soon name="Member Detail" /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/reports/roll" element={
        <ProtectedRoute>
          <Layout><Soon name="Division Roll" /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/reports/efficiency" element={
        <ProtectedRoute>
          <Layout><Soon name="Efficiency Report" /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/reports/corp-return" element={
        <ProtectedRoute requireRole="corp_admin">
          <Layout><Soon name="Corp Return" /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/divisions" element={
        <ProtectedRoute requireRole="corp_admin">
          <Layout><Soon name="Divisions" /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/users" element={
        <ProtectedRoute requireRole="corp_admin">
          <Layout><Soon name="User Management" /></Layout>
        </ProtectedRoute>
      } />

      <Route path="/account" element={
        <ProtectedRoute>
          <Layout><Soon name="My Account" /></Layout>
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}