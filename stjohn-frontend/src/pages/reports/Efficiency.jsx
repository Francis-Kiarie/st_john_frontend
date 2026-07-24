import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../hooks/useAuth'
import { reportsApi } from '../../api/reports'
import { divisionsApi } from '../../api/divisions'
import { Printer, CheckCircle, XCircle, ChevronDown } from 'lucide-react'

function Dot({ met, label }) {
  return (
    <div title={label}
      className={`w-3 h-3 rounded-full flex-shrink-0 ${
        met ? 'bg-green-500' : 'bg-gray-200'
      }`}
    />
  )
}

function HoursBar({ value, target }) {
  const pct = Math.min((value / target) * 100, 100)
  const met = value >= target
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 bg-gray-100 rounded-full h-1.5">
        <div
          className={`h-1.5 rounded-full ${met ? 'bg-green-500' : 'bg-yellow-400'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-medium ${met ? 'text-green-700' : 'text-gray-500'}`}>
        {value}/{target}
      </span>
    </div>
  )
}

export default function Efficiency() {
  const { user, isCorpAdmin } = useAuth()
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(currentYear)
  const [divisionId, setDivisionId] = useState(user?.division_id ?? '')

  const { data: divisions } = useQuery({
    queryKey: ['divisions', user?.corp_id],
    queryFn: () => divisionsApi.list(user?.corp_id),
    enabled: !!user?.corp_id && isCorpAdmin,
  })

  const { data: report, isLoading, isError } = useQuery({
    queryKey: ['efficiency-report', divisionId, year],
    queryFn: () => reportsApi.divisionEfficiency(divisionId, year),
    enabled: !!divisionId,
  })

  const years = [currentYear - 1, currentYear, currentYear + 1]

  return (
    <div className="space-y-5">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Efficiency Report</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Annual BGR requirements per member
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                     text-white text-sm font-medium px-4 py-2.5 rounded-lg
                     transition-colors print:hidden"
        >
          <Printer size={15} /> Print Report
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap print:hidden">
        {isCorpAdmin && divisions?.length > 0 && (
          <div className="relative">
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
                  {div.name}
                </option>
              ))}
            </select>
            <ChevronDown size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2
                         text-gray-400 pointer-events-none" />
          </div>
        )}
        <div className="relative">
          <select
            value={year}
            onChange={(e) => setYear(+e.target.value)}
            className="appearance-none bg-white border border-gray-300 rounded-lg
                       pl-4 pr-10 py-2.5 text-sm focus:outline-none
                       focus:ring-2 focus:ring-green-600 text-gray-700"
          >
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <ChevronDown size={14}
            className="absolute right-3 top-1/2 -translate-y-1/2
                       text-gray-400 pointer-events-none" />
        </div>
      </div>

      {!divisionId && (
        <div className="text-center py-16 text-gray-400 text-sm">
          Select a division to view the efficiency report.
        </div>
      )}
      {isLoading && (
        <div className="text-center py-16 text-gray-400 text-sm">Loading…</div>
      )}
      {isError && (
        <div className="text-center py-16 text-red-400 text-sm">
          Failed to load report.
        </div>
      )}

      {report && (
        <div className="space-y-4">

          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl font-bold text-gray-900">
                {report.total_assessed}
              </p>
              <p className="text-xs text-gray-400 mt-1">Members Assessed</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
              <p className="text-2xl font-bold text-green-700">
                {report.total_efficient}
              </p>
              <p className="text-xs text-gray-400 mt-1">Efficient</p>
            </div>
            <div className={`border rounded-xl p-5 text-center ${
              report.efficiency_rate_percent >= 75
                ? 'bg-green-50 border-green-200'
                : 'bg-yellow-50 border-yellow-200'
            }`}>
              <p className={`text-2xl font-bold ${
                report.efficiency_rate_percent >= 75
                  ? 'text-green-700' : 'text-yellow-700'
              }`}>
                {report.efficiency_rate_percent}%
              </p>
              <p className="text-xs text-gray-400 mt-1">Efficiency Rate</p>
            </div>
          </div>

          {/* Print header */}
          <div className="hidden print:block text-center py-4 border-b border-gray-200">
            <h1 className="text-xl font-bold">St. John Ambulance Kenya</h1>
            <h2 className="text-base font-semibold mt-1">
              {report.division_name} — {year} Efficiency Report
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Generated {new Date(report.generated_on).toLocaleDateString('en-KE', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}
            </p>
          </div>

          {/* BGR requirements legend */}
          <div className="bg-green-50 border border-green-200 rounded-xl
                          px-5 py-3 print:hidden">
            <p className="text-xs font-semibold text-green-800 mb-2">
              BGR Requirements — {year}
            </p>
            <div className="flex items-center gap-4 flex-wrap text-xs text-green-700">
              <span className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                Public Duty ≥30hrs
              </span>
              <span className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                Community Service ≥24hrs
              </span>
              <span className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                Meetings ≥12
              </span>
              <span className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                First Aid Exam
              </span>
              <span className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                Annual Parade
              </span>
            </div>
          </div>

          {/* Member table */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-gray-50
                            border-b border-gray-200 text-xs font-semibold
                            text-gray-500 uppercase tracking-wide">
              <div className="col-span-3">Member</div>
              <div className="col-span-2">Public Duty</div>
              <div className="col-span-2">Community</div>
              <div className="col-span-1 text-center">Meetings</div>
              <div className="col-span-1 text-center">Exam</div>
              <div className="col-span-1 text-center">Parade</div>
              <div className="col-span-2 text-center">Status</div>
            </div>

            <div className="divide-y divide-gray-50">
              {report.members.map((m) => (
                <div
                  key={m.membership_number}
                  className="grid grid-cols-12 gap-2 px-5 py-3.5 items-center"
                >
                  <div className="col-span-3 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {m.full_name}
                    </p>
                    <p className="text-xs font-mono text-gray-400">
                      {m.membership_number}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <HoursBar value={+m.public_duty_hours} target={30} />
                  </div>
                  <div className="col-span-2">
                    <HoursBar value={+m.community_service_hours} target={24} />
                  </div>
                  <div className="col-span-1 flex justify-center">
                    <div className="flex items-center gap-1">
                      <Dot met={m.divisional_meetings_attended >= 12}
                        label="Meetings ≥12" />
                      <span className="text-xs text-gray-500">
                        {m.divisional_meetings_attended}/12
                      </span>
                    </div>
                  </div>
                  <div className="col-span-1 flex justify-center">
                    {m.first_aid_exam_passed
                      ? <CheckCircle size={16} className="text-green-500" />
                      : <XCircle size={16} className="text-gray-200" />
                    }
                  </div>
                  <div className="col-span-1 flex justify-center">
                    {m.annual_parade_attended
                      ? <CheckCircle size={16} className="text-green-500" />
                      : <XCircle size={16} className="text-gray-200" />
                    }
                  </div>
                  <div className="col-span-2 flex justify-center">
                    <span className={`text-xs font-semibold px-2.5 py-1
                                     rounded-full ${
                      m.is_efficient
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {m.is_efficient ? 'Efficient' : 'Pending'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  )
}