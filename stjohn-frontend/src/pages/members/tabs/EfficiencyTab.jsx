import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { membersApi } from '../../../api/members'
import { useAuth } from '../../../hooks/useAuth'
import { CheckCircle, XCircle } from 'lucide-react'

function RequirementRow({ label, current, target, met, unit = 'hrs' }) {
  const pct = target ? Math.min((current / target) * 100, 100) : 0
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-gray-600 font-medium">{label}</span>
        <span className={met ? 'text-green-600 font-semibold' : 'text-gray-500'}>
          {typeof current === 'boolean'
            ? (current ? '✓ Done' : '✗ Pending')
            : `${current} / ${target} ${unit}`}
        </span>
      </div>
      {typeof current !== 'boolean' && (
        <div className="bg-gray-100 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all ${
              met ? 'bg-green-500' : 'bg-yellow-400'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  )
}

function AssessForm({ memberId, year, record, onDone }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    year,
    first_aid_exam_passed: record?.first_aid_exam_passed ?? false,
    annual_parade_attended: record?.annual_parade_attended ?? false,
    assessed_by: '',
    notes: '',
  })

  const mutation = useMutation({
    mutationFn: (data) => membersApi.assessEfficiency(memberId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['efficiency', memberId] })
      onDone()
    },
  })

  const submit = (e) => {
    e.preventDefault()
    if (!form.assessed_by.trim()) return
    mutation.mutate(form)
  }

  return (
    <form onSubmit={submit}
      className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
      <h3 className="font-medium text-gray-800 text-sm">
        Record {year} Assessment
      </h3>
      <div className="space-y-3">
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox"
            checked={form.first_aid_exam_passed}
            onChange={(e) => setForm(p => ({
              ...p, first_aid_exam_passed: e.target.checked
            }))}
            className="h-4 w-4 rounded border-gray-300 text-green-700" />
          <span className="text-sm text-gray-700">First aid exam passed</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox"
            checked={form.annual_parade_attended}
            onChange={(e) => setForm(p => ({
              ...p, annual_parade_attended: e.target.checked
            }))}
            className="h-4 w-4 rounded border-gray-300 text-green-700" />
          <span className="text-sm text-gray-700">
            Annual inspection parade attended
          </span>
        </label>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Assessed By *
          </label>
          <input type="text"
            value={form.assessed_by}
            onChange={(e) => setForm(p => ({ ...p, assessed_by: e.target.value }))}
            placeholder="Name and rank of assessor"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Notes
          </label>
          <input type="text"
            value={form.notes}
            onChange={(e) => setForm(p => ({ ...p, notes: e.target.value }))}
            placeholder="optional"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onDone}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg
                     text-gray-700 hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={mutation.isPending}
          className="px-4 py-2 text-sm bg-green-800 hover:bg-green-700
                     text-white rounded-lg disabled:opacity-60">
          {mutation.isPending ? 'Saving…' : 'Save Assessment'}
        </button>
      </div>
    </form>
  )
}

export default function EfficiencyTab({ memberId }) {
  const { isSuperintendentOrAbove } = useAuth()
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [showAssess, setShowAssess] = useState(false)

  const { data: records = [], isLoading } = useQuery({
    queryKey: ['efficiency', memberId],
    queryFn: () => membersApi.getEfficiency(memberId),
  })

  const record = records.find(r => r.year === selectedYear)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <select value={selectedYear}
          onChange={(e) => { setSelectedYear(+e.target.value); setShowAssess(false) }}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2
                     focus:outline-none focus:ring-2 focus:ring-green-600">
          {[2024, 2025, 2026, 2027].map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        {isSuperintendentOrAbove && !showAssess && (
          <button onClick={() => setShowAssess(true)}
            className="text-sm bg-green-800 hover:bg-green-700 text-white
                       px-4 py-2 rounded-lg transition-colors">
            Record Assessment
          </button>
        )}
      </div>

      {showAssess && (
        <AssessForm
          memberId={memberId}
          year={selectedYear}
          record={record}
          onDone={() => setShowAssess(false)}
        />
      )}

      {isLoading ? (
        <p className="text-sm text-gray-400 text-center py-8">Loading…</p>
      ) : !record ? (
        <p className="text-sm text-gray-400 text-center py-8">
          No efficiency data for {selectedYear} yet.
        </p>
      ) : (
        <div className="space-y-4">
          {/* Overall badge */}
          <div className={`flex items-center gap-3 px-5 py-4 rounded-xl border ${
            record.is_efficient
              ? 'bg-green-50 border-green-200'
              : 'bg-yellow-50 border-yellow-200'
          }`}>
            {record.is_efficient
              ? <CheckCircle size={20} className="text-green-600" />
              : <XCircle size={20} className="text-yellow-600" />
            }
            <div>
              <p className={`font-semibold text-sm ${
                record.is_efficient ? 'text-green-800' : 'text-yellow-800'
              }`}>
                {record.is_efficient
                  ? `Efficient for ${selectedYear}`
                  : `Not yet efficient for ${selectedYear}`}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {record.is_efficient
                  ? 'All 5 BGR requirements met'
                  : 'One or more BGR requirements not yet met'}
              </p>
            </div>
          </div>

          {/* Requirements breakdown */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700">
              BGR Requirements — {selectedYear}
            </h3>
            <RequirementRow
              label="Public Duty Hours"
              current={+record.public_duty_hours}
              target={30}
              met={+record.public_duty_hours >= 30}
            />
            <RequirementRow
              label="Community Service Hours"
              current={+record.community_service_hours}
              target={24}
              met={+record.community_service_hours >= 24}
            />
            <RequirementRow
              label="Divisional Meetings"
              current={record.divisional_meetings_attended}
              target={12}
              met={record.divisional_meetings_attended >= 12}
              unit="meetings"
            />
            <RequirementRow
              label="First Aid Exam"
              current={record.first_aid_exam_passed}
              met={record.first_aid_exam_passed}
            />
            <RequirementRow
              label="Annual Inspection Parade"
              current={record.annual_parade_attended}
              met={record.annual_parade_attended}
            />
          </div>

          {record.assessed_by && (
            <p className="text-xs text-gray-400 text-right">
              Assessed by {record.assessed_by}
              {record.assessed_date && ` on ${new Date(record.assessed_date)
                .toLocaleDateString('en-KE', {
                  day: 'numeric', month: 'short', year: 'numeric'
                })}`}
            </p>
          )}
        </div>
      )}
    </div>
  )
}