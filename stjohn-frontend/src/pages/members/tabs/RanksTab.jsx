import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { membersApi } from '../../../api/members'
import { useAuth } from '../../../hooks/useAuth'
import { Plus, CheckCircle, Clock } from 'lucide-react'
import RankBadge from '../../../components/RankBadge'

const RANK_LADDER = [
  'member', 'corporal', 'sergeant',
  'acting_div_officer', 'div_officer', 'div_superintendent'
]

const RANK_LABELS = {
  member:             'Member',
  corporal:           'Corporal',
  sergeant:           'Sergeant',
  acting_div_officer: 'Acting Div. Officer',
  div_officer:        'Divisional Officer',
  div_superintendent: 'Div. Superintendent',
}

function PromoteForm({ memberId, currentRank, onDone }) {
  const queryClient = useQueryClient()
  const currentIndex = RANK_LADDER.indexOf(currentRank)
  const nextRank = RANK_LADDER[currentIndex + 1]

  const [form, setForm] = useState({
    new_rank: nextRank ?? '',
    specialist_rank: 'none',
    appointed_date: new Date().toISOString().split('T')[0],
    appointed_by: '',
    authorization_ref: '',
  })
  const [errors, setErrors] = useState({})
  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const mutation = useMutation({
    mutationFn: (data) => membersApi.promote(memberId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rank-history', memberId] })
      queryClient.invalidateQueries({ queryKey: ['member', memberId] })
      onDone()
    },
  })

  const submit = (e) => {
    e.preventDefault()
    const e2 = {}
    if (!form.appointed_by.trim()) e2.appointed_by = 'Required'
    setErrors(e2)
    if (Object.keys(e2).length) return
    mutation.mutate(form)
  }

  if (!nextRank) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center">
        <CheckCircle size={24} className="text-green-600 mx-auto mb-2" />
        <p className="text-sm font-medium text-green-800">
          Highest rank achieved — Divisional Superintendent
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submit}
      className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
      <h3 className="font-medium text-gray-800 text-sm">Promote Member</h3>
      <div className="flex items-center gap-3 bg-white border border-gray-200
                      rounded-lg px-4 py-3">
        <RankBadge rank={currentRank} />
        <span className="text-gray-400 text-sm">→</span>
        <RankBadge rank={nextRank} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Appointment Date *
          </label>
          <input type="date" value={form.appointed_date}
            onChange={set('appointed_date')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Appointed By *
          </label>
          <input type="text" value={form.appointed_by}
            onChange={set('appointed_by')} placeholder="e.g. Corp Superintendent"
            className={`w-full px-3 py-2 border rounded-lg text-sm
                        focus:outline-none focus:ring-2 focus:ring-green-600
                        ${errors.appointed_by ? 'border-red-400' : 'border-gray-300'}`} />
          {errors.appointed_by && (
            <p className="text-xs text-red-600 mt-1">{errors.appointed_by}</p>
          )}
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Authorization Reference (BGR order / letter ref)
          </label>
          <input type="text" value={form.authorization_ref}
            onChange={set('authorization_ref')}
            placeholder="e.g. BGR Reg. 12(a) or letter ref"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
      </div>
      {mutation.isError && (
        <p className="text-xs text-red-600">
          {mutation.error?.response?.data?.detail ?? 'Promotion failed'}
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
          {mutation.isPending ? 'Saving…' : 'Confirm Promotion'}
        </button>
      </div>
    </form>
  )
}

export default function RanksTab({ memberId, currentRank }) {
  const { isSuperintendentOrAbove } = useAuth()
  const [showForm, setShowForm] = useState(false)

  const { data: history = [], isLoading } = useQuery({
    queryKey: ['rank-history', memberId],
    queryFn: () => membersApi.getRankHistory(memberId),
  })

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">
          Full rank appointment history
        </p>
        {isSuperintendentOrAbove && !showForm && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                       text-white text-sm px-4 py-2 rounded-lg transition-colors">
            <Plus size={14} /> Promote
          </button>
        )}
      </div>

      {showForm && (
        <PromoteForm
          memberId={memberId}
          currentRank={currentRank}
          onDone={() => setShowForm(false)}
        />
      )}

      {isLoading ? (
        <p className="text-sm text-gray-400 py-8 text-center">Loading…</p>
      ) : (
        <div className="space-y-3">
          {history.map((appt) => (
            <div key={appt.id}
              className="flex items-center gap-4 bg-white border border-gray-200
                         rounded-xl px-5 py-4">
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                appt.is_current ? 'bg-green-500' : 'bg-gray-300'
              }`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <RankBadge rank={appt.rank} />
                  {appt.is_current && (
                    <span className="text-xs text-green-600 font-medium">Current</span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Appointed {new Date(appt.appointed_date).toLocaleDateString('en-KE', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })}
                  {appt.vacated_date && ` · Vacated ${new Date(appt.vacated_date)
                    .toLocaleDateString('en-KE', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}`}
                </p>
                <p className="text-xs text-gray-400">
                  By {appt.appointed_by}
                  {appt.authorization_ref && ` · Ref: ${appt.authorization_ref}`}
                </p>
              </div>
              {!appt.is_current && (
                <Clock size={14} className="text-gray-300 flex-shrink-0" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}