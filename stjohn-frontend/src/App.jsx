import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import MemberList from './pages/members/MemberList'
import MemberNew from './pages/members/MemberNew'
import MemberDetail from './pages/members/MemberDetail' 
import Roll from './pages/reports/Roll'
import Efficiency from './pages/reports/Efficiency'
import CorpReturn from './pages/reports/CorpReturn'
import Divisions from './pages/Divisions'
import Users from './pages/Users'
import Account from './pages/Account'

const Soon = ({ name }) => (
  <div className="text-center py-20 text-gray-400">
    <p className="text-lg font-medium">{name}</p>
    <p className="text-sm mt-1">Coming soon</p>
  </div>
)

// Wraps all protected routes in one Layout instance
function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <Layout>
        <Outlet />
      </Layout>
    </ProtectedRoute>
  )
}

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={
        user ? <Navigate to="/" replace /> : <Login />
      } />

      {/* All protected routes share ONE Layout instance */}
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Dashboard />} />

        <Route path="/members" element={<MemberList />} />

        <Route path="/members/new" element={
          <ProtectedRoute requireRole="division_secretary">
            <MemberNew />
          </ProtectedRoute>
        } />

        <Route path="/members/:id" element={<MemberDetail />} />

        <Route path="/reports/roll" element={<Roll />} />

        <Route path="/reports/efficiency" element={<Efficiency />} />

        <Route path="/reports/corp-return" element={
          <ProtectedRoute requireRole="corp_admin">
            <CorpReturn />
          </ProtectedRoute>
        } />

        <Route path="/divisions" element={
          <ProtectedRoute requireRole="corp_admin">
            <Divisions />
          </ProtectedRoute>
        } />

        <Route path="/users" element={
          <ProtectedRoute requireRole="corp_admin">
            <Users />
          </ProtectedRoute>
        } />

        <Route path="/account" element={<Account />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}