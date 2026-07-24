import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../hooks/useAuth'
import { reportsApi } from '../../api/reports'
import { Printer } from 'lucide-react'

function EfficiencyBar({ rate }) {
  const colour =
    rate >= 75 ? 'bg-green-500' :
    rate >= 50 ? 'bg-yellow-400' : 'bg-red-400'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 rounded-full h-1.5">
        <div
          className={`h-1.5 rounded-full ${colour}`}
          style={{ width: `${Math.min(rate, 100)}%` }}
        />
      </div>
      <span className="text-xs font-medium text-gray-600 w-8 text-right">
        {rate}%
      </span>
    </div>
  )
}

export default function CorpReturn() {
  const { user } = useAuth()
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(currentYear)

  const { data: report, isLoading, isError } = useQuery({
    queryKey: ['corp-return-report', user?.corp_id, year],
    queryFn: () => reportsApi.corpReturn(user?.corp_id, year),
    enabled: !!user?.corp_id,
  })

  const years = [currentYear - 1, currentYear, currentYear + 1]

  return (
    <div className="space-y-5">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Corp Return</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Submitted to county level per BGR requirements
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                     text-white text-sm font-medium px-4 py-2.5 rounded-lg
                     transition-colors print:hidden"
        >
          <Printer size={15} /> Print Return
        </button>
      </div>

      {/* Year picker */}
      <div className="print:hidden">
        <select
          value={year}
          onChange={(e) => setYear(+e.target.value)}
          className="bg-white border border-gray-300 rounded-lg px-4 py-2.5
                     text-sm focus:outline-none focus:ring-2 focus:ring-green-600
                     text-gray-700"
        >
          {years.map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {isLoading && (
        <div className="text-center py-16 text-gray-400 text-sm">
          Loading corp return…
        </div>
      )}
      {isError && (
        <div className="text-center py-16 text-red-400 text-sm">
          Failed to load corp return.
        </div>
      )}

      {report && (
        <div className="space-y-5">

          {/* Print header */}
          <div className="hidden print:block text-center py-6 border-b border-gray-200">
            <h1 className="text-xl font-bold">St. John Ambulance Kenya</h1>
            <h2 className="text-lg font-semibold mt-1">{report.corp_name}</h2>
            <p className="text-base mt-0.5">Annual Corps Return — {year}</p>
            <p className="text-sm text-gray-500 mt-1">
              {report.region} Region · {report.county} County
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Generated {new Date(report.generated_on).toLocaleDateString('en-KE', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}
            </p>
          </div>

          {/* Corp summary */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {report.corp_name}
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {report.region} Region · {report.county} County ·
                  Corp Code: {report.corp_code}
                </p>
              </div>
              <span className="text-sm font-semibold text-green-700 bg-green-50
                               border border-green-200 px-3 py-1 rounded-lg">
                {year}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {report.total_divisions}
                </p>
                <p className="text-xs text-gray-400 mt-1">Divisions</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {report.total_members}
                </p>
                <p className="text-xs text-gray-400 mt-1">Total Members</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-green-700">
                  {report.total_active}
                </p>
                <p className="text-xs text-gray-400 mt-1">Active Members</p>
              </div>
              <div className={`rounded-xl p-4 text-center ${
                report.overall_efficiency_rate_percent >= 75
                  ? 'bg-green-50' : 'bg-yellow-50'
              }`}>
                <p className={`text-2xl font-bold ${
                  report.overall_efficiency_rate_percent >= 75
                    ? 'text-green-700' : 'text-yellow-700'
                }`}>
                  {report.overall_efficiency_rate_percent}%
                </p>
                <p className="text-xs text-gray-400 mt-1">Overall Efficiency</p>
              </div>
            </div>
          </div>

          {/* Division breakdown */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-800">Division Breakdown</h3>
            </div>

            {/* Table header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50
                            border-b border-gray-200 text-xs font-semibold
                            text-gray-500 uppercase tracking-wide">
              <div className="col-span-4">Division</div>
              <div className="col-span-1 text-center">Type</div>
              <div className="col-span-1 text-center">Total</div>
              <div className="col-span-1 text-center">Active</div>
              <div className="col-span-1 text-center">Efficient</div>
              <div className="col-span-4">Efficiency Rate</div>
            </div>

            <div className="divide-y divide-gray-50">
              {report.divisions.map((div) => (
                <div
                  key={div.division_code}
                  className="grid grid-cols-12 gap-4 px-6 py-4 items-center"
                >
                  <div className="col-span-4">
                    <p className="text-sm font-medium text-gray-800">
                      {div.division_name}
                    </p>
                    <p className="text-xs font-mono text-gray-400 mt-0.5">
                      {div.division_code}
                    </p>
                  </div>
                  <div className="col-span-1 text-center">
                    <span className="text-xs bg-gray-100 text-gray-600
                                     px-2 py-0.5 rounded-full capitalize">
                      {div.division_type}
                    </span>
                  </div>
                  <div className="col-span-1 text-center">
                    <p className="text-sm font-medium text-gray-700">
                      {div.total_members}
                    </p>
                  </div>
                  <div className="col-span-1 text-center">
                    <p className="text-sm font-medium text-green-700">
                      {div.active_members}
                    </p>
                  </div>
                  <div className="col-span-1 text-center">
                    <p className="text-sm font-medium text-blue-700">
                      {div.efficient_members}
                    </p>
                  </div>
                  <div className="col-span-4">
                    <EfficiencyBar rate={div.efficiency_rate_percent} />
                  </div>
                </div>
              ))}
            </div>

            {/* Corp total row */}
            <div className="grid grid-cols-12 gap-4 px-6 py-4 items-center
                            bg-green-50 border-t-2 border-green-200">
              <div className="col-span-4">
                <p className="text-sm font-bold text-gray-900">Corp Total</p>
              </div>
              <div className="col-span-1" />
              <div className="col-span-1 text-center">
                <p className="text-sm font-bold text-gray-900">
                  {report.total_members}
                </p>
              </div>
              <div className="col-span-1 text-center">
                <p className="text-sm font-bold text-green-700">
                  {report.total_active}
                </p>
              </div>
              <div className="col-span-1 text-center">
                <p className="text-sm font-bold text-blue-700">
                  {report.total_efficient}
                </p>
              </div>
              <div className="col-span-4">
                <EfficiencyBar rate={report.overall_efficiency_rate_percent} />
              </div>
            </div>
          </div>

          {/* Print signature block */}
          <div className="hidden print:block mt-12 pt-8 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-16">
              <div>
                <div className="border-t border-gray-400 pt-2 mt-12">
                  <p className="text-sm text-gray-600">Corp Superintendent</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Name, Rank, Date
                  </p>
                </div>
              </div>
              <div>
                <div className="border-t border-gray-400 pt-2 mt-12">
                  <p className="text-sm text-gray-600">County Commissioner</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Name, Rank, Date
  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  )
}