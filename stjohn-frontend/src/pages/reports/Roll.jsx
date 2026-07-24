import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../hooks/useAuth'
import { reportsApi } from '../../api/reports'
import { divisionsApi } from '../../api/divisions'
import { Printer, ChevronDown } from 'lucide-react'
import RankBadge from '../../components/RankBadge'
import StatusBadge from '../../components/StatusBadge'
import MemberAvatar from '../../components/MemberAvatar'

export default function Roll() {
  const { user, isCorpAdmin } = useAuth()
  const [divisionId, setDivisionId] = useState(user?.division_id ?? '')

  const { data: divisions } = useQuery({
    queryKey: ['divisions', user?.corp_id],
    queryFn: () => divisionsApi.list(user?.corp_id),
    enabled: !!user?.corp_id && isCorpAdmin,
  })

  const { data: roll, isLoading, isError } = useQuery({
    queryKey: ['roll', divisionId],
    queryFn: () => reportsApi.divisionRoll(divisionId),
    enabled: !!divisionId,
  })

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Division Membership Roll</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Sorted by rank — for parades and inspections
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                     text-white text-sm font-medium px-4 py-2.5 rounded-lg
                     transition-colors print:hidden"
        >
          <Printer size={15} />
          Print Roll
        </button>
      </div>

      {/* Division selector — corp admin only */}
      {isCorpAdmin && divisions?.length > 0 && (
        <div className="relative inline-block print:hidden">
          <select
            value={divisionId}
            onChange={(e) => setDivisionId(e.target.value)}
            className="appearance-none bg-white border border-gray-300 rounded-lg
                       pl-4 pr-10 py-2.5 text-sm focus:outline-none
                       focus:ring-2 focus:ring-green-600 text-gray-700"
          >
            <option value="">Select division…</option>
            {divisions.map(div => (
              <option key={div.id} value={div.id}>
                {div.name} ({div.division_code})
              </option>
            ))}
          </select>
          <ChevronDown size={14}
            className="absolute right-3 top-1/2 -translate-y-1/2
                       text-gray-400 pointer-events-none" />
        </div>
      )}

      {/* Loading / error states */}
      {!divisionId && (
        <div className="text-center py-16 text-gray-400 text-sm">
          Select a division to view the membership roll.
        </div>
      )}
      {isLoading && (
        <div className="text-center py-16 text-gray-400 text-sm">
          Loading roll…
        </div>
      )}
      {isError && (
        <div className="text-center py-16 text-red-400 text-sm">
          Failed to load roll. Please try again.
        </div>
      )}

      {/* Roll content */}
      {roll && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

          {/* Print header — hidden on screen */}
          <div className="hidden print:block px-8 py-6 border-b border-gray-200">
            <div className="text-center">
              <h1 className="text-xl font-bold">
                St. John Ambulance Kenya
              </h1>
              <h2 className="text-lg font-semibold mt-1">{roll.corp_name}</h2>
              <h3 className="text-base mt-0.5">{roll.division_name}</h3>
              <p className="text-sm text-gray-500 mt-1">
                Membership Roll — Generated {new Date(roll.generated_on)
                  .toLocaleDateString('en-KE', {
                    day: 'numeric', month: 'long', year: 'numeric'
                  })}
              </p>
            </div>
          </div>

          {/* Summary bar */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200
                          flex items-center gap-6 flex-wrap">
            <div>
              <p className="text-xs text-gray-400 font-medium">Division</p>
              <p className="text-sm font-semibold text-gray-800">
                {roll.division_name}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Type</p>
              <p className="text-sm font-semibold text-gray-800 capitalize">
                {roll.division_type}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Total Members</p>
              <p className="text-sm font-semibold text-gray-800">
                {roll.total_members}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Active</p>
              <p className="text-sm font-semibold text-green-700">
                {roll.active_members}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Generated</p>
              <p className="text-sm font-semibold text-gray-800">
                {new Date(roll.generated_on).toLocaleDateString('en-KE', {
                  day: 'numeric', month: 'short', year: 'numeric'
                })}
              </p>
            </div>
          </div>

          {/* Table header */}
          <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50
                          border-b border-gray-200 text-xs font-semibold
                          text-gray-500 uppercase tracking-wide">
            <div className="col-span-1">#</div>
            <div className="col-span-4">Member</div>
            <div className="col-span-2">Membership No.</div>
            <div className="col-span-2">Rank</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1">Enrolled</div>
          </div>

          {/* Member rows */}
          <div className="divide-y divide-gray-50">
            {roll.members.map((member, index) => (
              <div
                key={member.membership_number}
                className="grid grid-cols-12 gap-4 px-6 py-3.5 items-center
                           hover:bg-gray-50 transition-colors print:hover:bg-white"
              >
                <div className="col-span-1 text-xs text-gray-400 font-mono">
                  {index + 1}
                </div>
                <div className="col-span-4 flex items-center gap-3">
                  <MemberAvatar member={member} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {member.full_name}
                    </p>
                    <p className="text-xs text-gray-400">{member.phone}</p>
                  </div>
                </div>
                <div className="col-span-2">
                  <p className="text-xs font-mono text-gray-600">
                    {member.membership_number}
                  </p>
                </div>
                <div className="col-span-2">
                  <RankBadge rank={member.current_rank} />
                </div>
                <div className="col-span-2">
                  <StatusBadge status={member.status} />
                </div>
                <div className="col-span-1">
                  <p className="text-xs text-gray-500">
                    {new Date(member.enrolled_date).toLocaleDateString('en-KE', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Print footer */}
          <div className="hidden print:block px-8 py-4 border-t border-gray-200
                          mt-4 text-xs text-gray-400 text-center">
            St. John Ambulance Kenya · {roll.corp_name} · {roll.division_name}
            · Printed {new Date().toLocaleDateString('en-KE', {
              day: 'numeric', month: 'long', year: 'numeric'
            })}
          </div>
        </div>
      )}

    </div>
  )
}