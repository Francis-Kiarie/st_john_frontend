import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { membersApi } from '../../../api/members'
import { useAuth } from '../../../hooks/useAuth'
import { Plus, Clock } from 'lucide-react'

const DUTY_TYPES = [
  { value: 'public_duty', label: 'Public Duty' },
  { value: 'community_service', label: 'Community Service' },
  { value: 'divisional_meeting', label: 'Divisional Meeting' },
  { value: 'parade', label: 'Parade' },
  { value: 'training', label: 'Training' },
]

const DUTY_COLOURS = {
  public_duty:        'bg-blue-100 text-blue-700',
  community_service:  'bg-green-100 text-green-700',
  divisional_meeting: 'bg-purple-100 text-purple-700',
  parade:             'bg-yellow-100 text-yellow-700',
  training:           'bg-gray-100 text-gray-600',
}

function DutyForm({ memberId, onDone }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    duty_date: new Date().toISOString().split('T')[0],
    event_name: '',
    location: '',
    duty_type: 'public_duty',
    hours: '',
    supervisor: '',
    notes: '',
  })
  const [errors, setErrors] = useState({})

  const mutation = useMutation({
    mutationFn: (data) => membersApi.logDuty(memberId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['duties', memberId] })
      queryClient.invalidateQueries({ queryKey: ['efficiency', memberId] })
      onDone()
    },
  })

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const e2 = {}
    if (!form.event_name.trim()) e2.event_name = 'Required'
    if (!form.hours || isNaN(form.hours) || +form.hours <= 0) e2.hours = 'Enter valid hours'
    setErrors(e2)
    if (Object.keys(e2).length) return
    mutation.mutate({ ...form, hours: +form.hours })
  }

  return (
    <form onSubmit={submit} className="bg-gray-50 border border-gray-200
                                       rounded-xl p-5 space-y-4">
      <h3 className="font-medium text-gray-800 text-sm">Log New Duty</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Duty Date *
          </label>
          <input type="date" value={form.duty_date} onChange={set('duty_date')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Duty Type *
          </label>
          <select value={form.duty_type} onChange={set('duty_type')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600">
            {DUTY_TYPES.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Event Name *
          </label>
          <input type="text" value={form.event_name} onChange={set('event_name')}
            placeholder="e.g. Maai Mahiu Market Duty"
            className={`w-full px-3 py-2 border rounded-lg text-sm
                        focus:outline-none focus:ring-2 focus:ring-green-600
                        ${errors.event_name ? 'border-red-400' : 'border-gray-300'}`} />
          {errors.event_name && (
            <p className="text-xs text-red-600 mt-1">{errors.event_name}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Location
          </label>
          <input type="text" value={form.location} onChange={set('location')}
            placeholder="optional"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Hours *
          </label>
          <input type="number" min="0.5" step="0.5" value={form.hours}
            onChange={set('hours')} placeholder="e.g. 8"
            className={`w-full px-3 py-2 border rounded-lg text-sm
                        focus:outline-none focus:ring-2 focus:ring-green-600
                        ${errors.hours ? 'border-red-400' : 'border-gray-300'}`} />
          {errors.hours && (
            <p className="text-xs text-red-600 mt-1">{errors.hours}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Supervisor
          </label>
          <input type="text" value={form.supervisor} onChange={set('supervisor')}
            placeholder="optional"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Notes
          </label>
          <input type="text" value={form.notes} onChange={set('notes')}
            placeholder="optional"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
      </div>
      {mutation.isError && (
        <p className="text-xs text-red-600">
          {mutation.error?.response?.data?.detail ?? 'Failed to log duty'}
        </p>
      )}
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onDone}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg
                     text-gray-700 hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={mutation.isPending}
          className="px-4 py-2 text-sm bg-green-800 hover:bg-green-700
                     text-white rounded-lg disabled:opacity-60">
          {mutation.isPending ? 'Saving…' : 'Log Duty'}
        </button>
      </div>
    </form>
  )
}

export default function DutiesTab({ memberId }) {
  const { isSecretaryOrAbove } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear())

  const { data: duties = [], isLoading } = useQuery({
    queryKey: ['duties', memberId, yearFilter],
    queryFn: () => membersApi.getDuties(memberId, yearFilter),
  })

  const totalHours = duties.reduce((sum, d) => sum + +d.hours, 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <select value={yearFilter}
            onChange={(e) => setYearFilter(+e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2
                       focus:outline-none focus:ring-2 focus:ring-green-600">
            {[2024, 2025, 2026, 2027].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <span className="text-sm text-gray-500 flex items-center gap-1.5">
            <Clock size={14} />
            {totalHours} total hours
          </span>
        </div>
        {isSecretaryOrAbove && !showForm && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                       text-white text-sm px-4 py-2 rounded-lg transition-colors">
            <Plus size={14} /> Log Duty
          </button>
        )}
      </div>

      {showForm && (
        <DutyForm memberId={memberId} onDone={() => setShowForm(false)} />
      )}

      {isLoading ? (
        <p className="text-sm text-gray-400 py-8 text-center">Loading…</p>
      ) : duties.length === 0 ? (
        <p className="text-sm text-gray-400 py-8 text-center">
          No duties logged for {yearFilter}.
        </p>
      ) : (
        <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
          {duties.map((duty) => (
            <div key={duty.id} className="flex items-center gap-4 px-5 py-3.5 bg-white">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800">{duty.event_name}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(duty.duty_date).toLocaleDateString('en-KE', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })}
                  {duty.location && ` · ${duty.location}`}
                  {duty.supervisor && ` · Supervisor: ${duty.supervisor}`}
                </p>
              </div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full
                               ${DUTY_COLOURS[duty.duty_type]}`}>
                {DUTY_TYPES.find(t => t.value === duty.duty_type)?.label}
              </span>
              <span className="text-sm font-semibold text-gray-700 w-16 text-right">
                {duty.hours}h
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}