import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import {
  LayoutDashboard, Users, UserPlus, BarChart2,
  ClipboardList, Building2, UserCog, LogOut, ChevronRight
} from 'lucide-react'

const navItem = (to, icon, label) => ({ to, icon, label })

export default function Sidebar() {
  const { user, logout, isCorpAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navItems = [
    navItem('/', LayoutDashboard, 'Dashboard'),
    navItem('/members', Users, 'Members'),
    navItem('/members/new', UserPlus, 'Register Member'),
    navItem('/reports/roll', ClipboardList, 'Division Roll'),
    navItem('/reports/efficiency', BarChart2, 'Efficiency Report'),
    ...(isCorpAdmin ? [
      navItem('/reports/corp-return', BarChart2, 'Corp Return'),
      navItem('/divisions', Building2, 'Divisions'),
      navItem('/users', UserCog, 'Users'),
    ] : []),
  ]

  return (
    <aside className="w-64 min-h-screen bg-green-900 text-white flex flex-col">

      {/* Logo / org name */}
      <div className="px-6 py-5 border-b border-green-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <span className="text-green-900 font-bold text-xs">SJ</span>
          </div>
          <div>
            <p className="font-semibold text-sm leading-tight">St. John Ambulance Kenya</p>
            <p className="text-green-300 text-xs">Member Registry</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-green-700 text-white font-medium'
                  : 'text-green-200 hover:bg-green-800 hover:text-white'
              }`
            }
          >
            <Icon size={17} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={13} className="opacity-40" />
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="px-4 py-4 border-t border-green-800">
        <div className="mb-3 px-2">
          <p className="text-sm font-medium truncate">{user?.full_name}</p>
          <p className="text-xs text-green-300 truncate capitalize">
            {user?.role?.replace(/_/g, ' ')}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-green-200 hover:bg-green-800 hover:text-white transition-colors"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  )
}