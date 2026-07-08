import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../hooks/useAuth'
import { membersApi } from '../api/members'
import { reportsApi } from '../api/reports'
import { divisionsApi } from '../api/divisions'
import { Users, UserCheck, TrendingUp, Building2, AlertCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge'
import RankBadge from '../components/RankBadge'

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, colour }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
      <div className={`p-2.5 rounded-lg ${colour}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
        <p className="text-sm font-medium text-gray-600 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
    </div>
  )
}

// ── Efficiency progress bar ───────────────────────────────────────────────────
function EfficiencyBar({ rate }) {
  const colour =
    rate >= 75 ? 'bg-green-500' :
    rate >= 50 ? 'bg-yellow-400' :
    'bg-red-400'

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all ${colour}`}
          style={{ width: `${Math.min(rate, 100)}%` }}
        />
      </div>
      <span className="text-sm font-medium text-gray-700 w-10 text-right">
        {rate}%
      </span>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user, isCorpAdmin } = useAuth()
  const year = new Date().getFullYear()

  // Fetch members list for counts
  const { data: membersData } = useQuery({
    queryKey: ['members', 'dashboard'],
    queryFn: () => membersApi.list({ limit: 100 }),
  })

  // Fetch divisions
  const { data: divisions } = useQuery({
    queryKey: ['divisions', user?.corp_id],
    queryFn: () => divisionsApi.list(user?.corp_id),
    enabled: !!user?.corp_id,
  })

  // Fetch efficiency report for the user's division (non-admin)
  const { data: efficiencyData } = useQuery({
    queryKey: ['efficiency', user?.division_id, year],
    queryFn: () => reportsApi.divisionEfficiency(user?.division_id, year),
    enabled: !!user?.division_id,
  })

  // Fetch corp return for admin
  const { data: corpReturn } = useQuery({
    queryKey: ['corp-return', user?.corp_id, year],
    queryFn: () => reportsApi.corpReturn(user?.corp_id, year),
    enabled: !!user?.corp_id && isCorpAdmin,
  })

  // Derive stats
  const totalMembers = membersData?.total ?? 0
  const activeMembers = membersData?.results?.filter(m => m.status === 'active').length ?? 0
  const recentMembers = membersData?.results?.slice(0, 5) ?? []

  const efficiencyRate = isCorpAdmin
    ? corpReturn?.overall_efficiency_rate_percent ?? 0
    : efficiencyData?.efficiency_rate_percent ?? 0

  const totalDivisions = divisions?.length ?? 0

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Welcome back, {user?.full_name?.split(' ')[0]}.
          &nbsp;{new Date().toLocaleDateString('en-KE', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
          })}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Members"
          value={totalMembers}
          sub="All statuses"
          icon={Users}
          colour="bg-green-700"
        />
        <StatCard
          label="Active Members"
          value={activeMembers}
          sub="Current year"
          icon={UserCheck}
          colour="bg-blue-600"
        />
        <StatCard
          label={`${year} Efficiency`}
          value={`${efficiencyRate}%`}
          sub="Against BGR requirements"
          icon={TrendingUp}
          colour={efficiencyRate >= 75 ? 'bg-green-600' : 'bg-yellow-500'}
        />
        {isCorpAdmin && (
          <StatCard
            label="Divisions"
            value={totalDivisions}
            sub="Under this corp"
            icon={Building2}
            colour="bg-purple-600"
          />
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Recent members */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Recent Members</h2>
            <Link
              to="/members"
              className="text-xs text-green-700 hover:text-green-900 font-medium"
            >
              View all →
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentMembers.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">
                No members registered yet.
              </p>
            ) : (
              recentMembers.map((member) => (
                <Link
                  key={member.id}
                  to={`/members/${member.id}`}
                  className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors"
                >
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {member.photo_url ? (
                      <img
                        src={`${import.meta.env.VITE_API_URL}${member.photo_url}`}
                        alt={member.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-green-800 font-semibold text-sm">
                        {member.full_name?.charAt(0)}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {member.full_name}
                    </p>
                    <p className="text-xs text-gray-400 font-mono">
                      {member.membership_number}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={member.status} />
                    <RankBadge rank={member.current_rank} />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Efficiency summary by division — admin view */}
        {isCorpAdmin && corpReturn ? (
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-800">
                {year} Efficiency by Division
              </h2>
              <Link
                to="/reports/corp-return"
                className="text-xs text-green-700 hover:text-green-900 font-medium"
              >
                Full report →
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {corpReturn.divisions?.map((div) => (
                <div key={div.division_code} className="px-5 py-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {div.division_name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {div.active_members} active · {div.efficient_members} efficient
                      </p>
                    </div>
                    <span className="text-xs font-mono text-gray-400">
                      {div.division_code}
                    </span>
                  </div>
                  <EfficiencyBar rate={div.efficiency_rate_percent} />
                </div>
              ))}
              {!corpReturn.divisions?.length && (
                <p className="text-sm text-gray-400 text-center py-8">
                  No divisions found.
                </p>
              )}
            </div>
          </div>
        ) : (

          /* Division efficiency — non-admin view */
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-800">
                {year} Efficiency — Your Division
              </h2>
              <Link
                to="/reports/efficiency"
                className="text-xs text-green-700 hover:text-green-900 font-medium"
              >
                Full report →
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {efficiencyData?.members?.slice(0, 6).map((m) => (
                <div key={m.membership_number} className="px-5 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {m.full_name}
                    </p>
                    <p className="text-xs text-gray-400 font-mono">
                      {m.membership_number}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* BGR requirement dots */}
                    {[
                      { label: 'Duty', met: m.public_duty_hours >= 30 },
                      { label: 'Community', met: m.community_service_hours >= 24 },
                      { label: 'Meetings', met: m.divisional_meetings_attended >= 12 },
                      { label: 'Exam', met: m.first_aid_exam_passed },
                      { label: 'Parade', met: m.annual_parade_attended },
                    ].map(({ label, met }) => (
                      <div
                        key={label}
                        title={label}
                        className={`w-2.5 h-2.5 rounded-full ${met ? 'bg-green-500' : 'bg-gray-200'}`}
                      />
                    ))}
                    <span className={`text-xs font-medium ml-1 ${m.is_efficient ? 'text-green-700' : 'text-gray-400'}`}>
                      {m.is_efficient ? 'Efficient' : 'Pending'}
                    </span>
                  </div>
                </div>
              ))}
              {!efficiencyData?.members?.length && (
                <p className="text-sm text-gray-400 text-center py-8">
                  No efficiency data for {year} yet.
                </p>
              )}
            </div>
          </div>
        )}

      </div>

      {/* BGR requirements reminder */}
      <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 flex gap-3">
        <AlertCircle size={18} className="text-green-700 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-green-800">
            {year} Annual efficiency requirements
          </p>
          <p className="text-xs text-green-700 mt-0.5">
            30 hrs public duty · 24 hrs community service ·
            12 divisional meetings · First aid exam · Annual inspection parade
          </p>
        </div>
      </div>

    </div>
  )
}