import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../hooks/useAuth'
import { divisionsApi } from '../api/divisions'
import { Plus, Building2, X } from 'lucide-react'

const DIVISION_TYPES = [
  { value: 'adult',       label: 'Adult' },
  { value: 'cadet',       label: 'Cadet' },
  { value: 'nursing',     label: 'Nursing' },
  { value: 'dolphin_pod', label: 'Dolphin Pod' },
]

const DAYS = [
  'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'
]

const TYPE_COLOURS = {
  adult:       'bg-blue-100 text-blue-700',
  cadet:       'bg-green-100 text-green-700',
  nursing:     'bg-pink-100 text-pink-700',
  dolphin_pod: 'bg-purple-100 text-purple-700',
}

function DivisionForm({ corpId, onDone }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    corp_id: corpId,
    division_code: '',
    name: '',
    type: 'adult',
    meeting_venue: '',
    meeting_day: '',
    meeting_time: '',
    established_date: '',
  })
  const [errors, setErrors] = useState({})
  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const mutation = useMutation({
    mutationFn: (data) => divisionsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['divisions'] })
      onDone()
    },
  })

  const submit = (e) => {
    e.preventDefault()
    const e2 = {}
    if (!form.division_code.trim()) e2.division_code = 'Required'
    if (!form.name.trim()) e2.name = 'Required'
    if (!form.type) e2.type = 'Required'
    setErrors(e2)
    if (Object.keys(e2).length) return
    mutation.mutate({
      ...form,
      established_date: form.established_date || null,
      meeting_venue: form.meeting_venue || null,
      meeting_day: form.meeting_day || null,
      meeting_time: form.meeting_time || null,
    })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-800">New Division</h2>
        <button onClick={onDone}
          className="text-gray-400 hover:text-gray-600">
          <X size={18} />
        </button>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Division Code * <span className="text-gray-400">(e.g. AD01)</span>
            </label>
            <input type="text" value={form.division_code}
              onChange={set('division_code')}
              placeholder="AD01"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
                          focus:outline-none focus:ring-2 focus:ring-green-600
                          ${errors.division_code ? 'border-red-400' : 'border-gray-300'}`} />
            {errors.division_code && (
              <p className="text-xs text-red-600 mt-1">{errors.division_code}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Type *
            </label>
            <select value={form.type} onChange={set('type')}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg
                         text-sm focus:outline-none focus:ring-2 focus:ring-green-600">
              {DIVISION_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Division Name *
            </label>
            <input type="text" value={form.name} onChange={set('name')}
              placeholder="e.g. Maai Mahiu Adult Division 01"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
                          focus:outline-none focus:ring-2 focus:ring-green-600
                          ${errors.name ? 'border-red-400' : 'border-gray-300'}`} />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Meeting Venue
            </label>
            <input type="text" value={form.meeting_venue}
              onChange={set('meeting_venue')}
              placeholder="e.g. Maai Mahiu Community Hall"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg
                         text-sm focus:outline-none focus:ring-2 focus:ring-green-600" />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Meeting Day
            </label>
            <select value={form.meeting_day} onChange={set('meeting_day')}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg
                         text-sm focus:outline-none focus:ring-2 focus:ring-green-600">
              <option value="">Select day…</option>
              {DAYS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Meeting Time
            </label>
            <input type="time" value={form.meeting_time}
              onChange={set('meeting_time')}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg
                         text-sm focus:outline-none focus:ring-2 focus:ring-green-600" />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Established Date
            </label>
            <input type="date" value={form.established_date}
              onChange={set('established_date')}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg
                         text-sm focus:outline-none focus:ring-2 focus:ring-green-600" />
          </div>

        </div>

        {mutation.isError && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <p className="text-sm text-red-700">
              {mutation.error?.response?.data?.detail ?? 'Failed to create division'}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onDone}
            className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm
                       text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={mutation.isPending}
            className="px-5 py-2.5 bg-green-800 hover:bg-green-700 text-white
                       rounded-lg text-sm font-medium disabled:opacity-60
                       transition-colors">
            {mutation.isPending ? 'Creating…' : 'Create Division'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function Divisions() {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)

  const { data: divisions = [], isLoading } = useQuery({
    queryKey: ['divisions', user?.corp_id],
    queryFn: () => divisionsApi.list(user?.corp_id),
    enabled: !!user?.corp_id,
  })

  return (
    <div className="space-y-5 max-w-4xl mx-auto">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Divisions</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {divisions.length} division{divisions.length !== 1 ? 's' : ''} in this corp
          </p>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                       text-white text-sm font-medium px-4 py-2.5 rounded-lg
                       transition-colors">
            <Plus size={15} /> New Division
          </button>
        )}
      </div>

      {showForm && (
        <DivisionForm
          corpId={user?.corp_id}
          onDone={() => setShowForm(false)}
        />
      )}

      {isLoading ? (
        <p className="text-center py-12 text-gray-400 text-sm">Loading…</p>
      ) : divisions.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-xl">
          <Building2 size={32} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm font-medium">No divisions yet</p>
          <p className="text-gray-300 text-xs mt-1">
            Create the first division to get started
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {divisions.map((div) => (
            <div key={div.id}
              className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-gray-800">{div.name}</p>
                  <p className="text-xs font-mono text-gray-400 mt-0.5">
                    {div.division_code}
                  </p>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full
                                 capitalize ${TYPE_COLOURS[div.type]}`}>
                  {div.type.replace('_', ' ')}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-gray-500">
                {div.meeting_venue && (
                  <p>📍 {div.meeting_venue}</p>
                )}
                {div.meeting_day && (
                  <p>🗓 {div.meeting_day}
                    {div.meeting_time && ` at ${div.meeting_time}`}
                  </p>
                )}
                {div.established_date && (
                  <p>Founded {new Date(div.established_date)
                    .toLocaleDateString('en-KE', {
                      day: 'numeric', month: 'long', year: 'numeric'
                    })}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full
                                 ${div.status === 'active'
                                   ? 'bg-green-100 text-green-700'
                                   : 'bg-gray-100 text-gray-500'}`}>
                  {div.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}