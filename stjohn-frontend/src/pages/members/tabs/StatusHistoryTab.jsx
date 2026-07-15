import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { membersApi } from '../../../api/members'
import { useAuth } from '../../../hooks/useAuth'
import { AlertTriangle } from 'lucide-react'
import StatusBadge from '../../../components/StatusBadge'

const STATUS_OPTIONS = [
  { value: 'active',      label: 'Active' },
  { value: 'suspended',   label: 'Suspended' },
  { value: 'discharged',  label: 'Discharged' },
  { value: 'transferred', label: 'Transferred' },
  { value: 'deceased',    label: 'Deceased' },
]

function StatusChangeForm({ memberId, currentStatus, onDone }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    new_status: '',
    changed_by: '',
    bgr_regulation_ref: '',
    reason: '',
  })
  const [errors, setErrors] = useState({})
  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const mutation = useMutation({
    mutationFn: (data) => membersApi.changeStatus(memberId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['status-history', memberId] })
      queryClient.invalidateQueries({ queryKey: ['member', memberId] })
      onDone()
    },
  })

  const submit = (e) => {
    e.preventDefault()
    const e2 = {}
    if (!form.new_status) e2.new_status = 'Select a new status'
    if (!form.changed_by.trim()) e2.changed_by = 'Required'
    if (!form.reason.trim()) e2.reason = 'Reason is required'
    setErrors(e2)
    if (Object.keys(e2).length) return
    mutation.mutate(form)
  }

  return (
    <form onSubmit={submit}
      className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
      <h3 className="font-medium text-gray-800 text-sm">Change Member Status</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            New Status *
          </label>
          <select value={form.new_status} onChange={set('new_status')}
            className={`w-full px-3 py-2 border rounded-lg text-sm
                        focus:outline-none focus:ring-2 focus:ring-green-600
                        ${errors.new_status ? 'border-red-400' : 'border-gray-300'}`}>
            <option value="">Select…</option>
            {STATUS_OPTIONS
              .filter(s => s.value !== currentStatus)
              .map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
          </select>
          {errors.new_status && (
            <p className="text-xs text-red-600 mt-1">{errors.new_status}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Actioned By *
          </label>
          <input type="text" value={form.changed_by} onChange={set('changed_by')}
            placeholder="Name and rank"
            className={`w-full px-3 py-2 border rounded-lg text-sm
                        focus:outline-none focus:ring-2 focus:ring-green-600
                        ${errors.changed_by ? 'border-red-400' : 'border-gray-300'}`} />
          {errors.changed_by && (
            <p className="text-xs text-red-600 mt-1">{errors.changed_by}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            BGR Regulation Reference
          </label>
          <input type="text" value={form.bgr_regulation_ref}
            onChange={set('bgr_regulation_ref')}
            placeholder="e.g. BGR Reg. 14(b)"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Reason *
          </label>
          <input type="text" value={form.reason} onChange={set('reason')}
            placeholder="State the reason for this status change"
            className={`w-full px-3 py-2 border rounded-lg text-sm
                        focus:outline-none focus:ring-2 focus:ring-green-600
                        ${errors.reason ? 'border-red-400' : 'border-gray-300'}`} />
          {errors.reason && (
            <p className="text-xs text-red-600 mt-1">{errors.reason}</p>
          )}
        </div>
      </div>
      {mutation.isError && (
        <p className="text-xs text-red-600">
          {mutation.error?.response?.data?.detail ?? 'Failed to update status'}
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
          {mutation.isPending ? 'Saving…' : 'Update Status'}
        </button>
      </div>
    </form>
  )
}

export default function StatusHistoryTab({ memberId, currentStatus }) {
  const { isSuperintendentOrAbove } = useAuth()
  const [showForm, setShowForm] = useState(false)

  const { data: history = [], isLoading } = useQuery({
    queryKey: ['status-history', memberId],
    queryFn: () => membersApi.getStatusHistory(memberId),
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Full status audit trail — {history.length} event{history.length !== 1 ? 's' : ''}
        </p>
        {isSuperintendentOrAbove && !showForm && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                       text-white text-sm px-4 py-2 rounded-lg transition-colors">
            <AlertTriangle size={14} /> Change Status
          </button>
        )}
      </div>

      {showForm && (
        <StatusChangeForm
          memberId={memberId}
          currentStatus={currentStatus}
          onDone={() => setShowForm(false)}
        />
      )}

      {isLoading ? (
        <p className="text-sm text-gray-400 text-center py-8">Loading…</p>
      ) : history.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">
          No status changes recorded.
        </p>
      ) : (
        <div className="space-y-3">
          {history.map((event) => (
            <div key={event.id}
              className="bg-white border border-gray-200 rounded-xl px-5 py-4">
              <div className="flex items-center gap-3 mb-2">
                <StatusBadge status={event.old_status} />
                <span className="text-gray-400 text-sm">→</span>
                <StatusBadge status={event.new_status} />
                <span className="text-xs text-gray-400 ml-auto">
                  {new Date(event.changed_date).toLocaleDateString('en-KE', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })}
                </span>
              </div>
              <p className="text-sm text-gray-700">{event.reason}</p>
              <p className="text-xs text-gray-400 mt-1">
                By {event.changed_by}
                {event.bgr_regulation_ref && ` · ${event.bgr_regulation_ref}`}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}