import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { membersApi } from '../../../api/members'
import { useAuth } from '../../../hooks/useAuth'
import { Plus, Trash2, Award } from 'lucide-react'

const CATEGORIES = [
  { value: 'meritorious', label: 'Meritorious Service' },
  { value: 'bravery',     label: 'Bravery' },
  { value: 'service',     label: 'Service' },
  { value: 'donation',    label: 'Donation' },
  { value: 'program',     label: 'Adult Program' },
  { value: 'state_honour',label: 'Kenya State Honour' },
  { value: 'divisional',  label: 'Divisional' },
]

const CAT_COLOURS = {
  meritorious:  'bg-yellow-100 text-yellow-800',
  bravery:      'bg-red-100 text-red-800',
  service:      'bg-blue-100 text-blue-800',
  donation:     'bg-purple-100 text-purple-800',
  program:      'bg-green-100 text-green-800',
  state_honour: 'bg-gray-100 text-gray-800',
  divisional:   'bg-orange-100 text-orange-800',
}

function AwardForm({ memberId, onDone }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    award_name: '',
    award_category: 'service',
    awarded_date: new Date().toISOString().split('T')[0],
    awarded_by: '',
    certificate_number: '',
    citation: '',
  })
  const [errors, setErrors] = useState({})
  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const mutation = useMutation({
    mutationFn: (data) => membersApi.addAward(memberId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['awards', memberId] })
      onDone()
    },
  })

  const submit = (e) => {
    e.preventDefault()
    const e2 = {}
    if (!form.award_name.trim()) e2.award_name = 'Required'
    if (!form.awarded_by.trim()) e2.awarded_by = 'Required'
    setErrors(e2)
    if (Object.keys(e2).length) return
    mutation.mutate(form)
  }

  return (
    <form onSubmit={submit}
      className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
      <h3 className="font-medium text-gray-800 text-sm">Record Award</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Award Name *
          </label>
          <input type="text" value={form.award_name} onChange={set('award_name')}
            placeholder="e.g. Service Medal of the Order"
            className={`w-full px-3 py-2 border rounded-lg text-sm
                        focus:outline-none focus:ring-2 focus:ring-green-600
                        ${errors.award_name ? 'border-red-400' : 'border-gray-300'}`} />
          {errors.award_name && (
            <p className="text-xs text-red-600 mt-1">{errors.award_name}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Category *
          </label>
          <select value={form.award_category} onChange={set('award_category')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600">
            {CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Awarded Date *
          </label>
          <input type="date" value={form.awarded_date} onChange={set('awarded_date')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Awarded By *
          </label>
          <input type="text" value={form.awarded_by} onChange={set('awarded_by')}
            placeholder="e.g. Corp Superintendent"
            className={`w-full px-3 py-2 border rounded-lg text-sm
                        focus:outline-none focus:ring-2 focus:ring-green-600
                        ${errors.awarded_by ? 'border-red-400' : 'border-gray-300'}`} />
          {errors.awarded_by && (
            <p className="text-xs text-red-600 mt-1">{errors.awarded_by}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Certificate Number
          </label>
          <input type="text" value={form.certificate_number}
            onChange={set('certificate_number')} placeholder="optional"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                       focus:outline-none focus:ring-2 focus:ring-green-600" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Citation
          </label>
          <input type="text" value={form.citation} onChange={set('citation')}
            placeholder="In recognition of…"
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
          {mutation.isPending ? 'Saving…' : 'Record Award'}
        </button>
      </div>
    </form>
  )
}

export default function AwardsTab({ memberId }) {
  const { isSecretaryOrAbove, isSuperintendentOrAbove } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const queryClient = useQueryClient()

  const { data: awards = [], isLoading } = useQuery({
    queryKey: ['awards', memberId],
    queryFn: () => membersApi.getAwards(memberId),
  })

  const deleteMutation = useMutation({
    mutationFn: (awardId) => membersApi.deleteAward(memberId, awardId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['awards', memberId] }),
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{awards.length} award{awards.length !== 1 ? 's' : ''}</p>
        {isSecretaryOrAbove && !showForm && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                       text-white text-sm px-4 py-2 rounded-lg transition-colors">
            <Plus size={14} /> Record Award
          </button>
        )}
      </div>

      {showForm && (
        <AwardForm memberId={memberId} onDone={() => setShowForm(false)} />
      )}

      {isLoading ? (
        <p className="text-sm text-gray-400 text-center py-8">Loading…</p>
      ) : awards.length === 0 ? (
        <div className="text-center py-12">
          <Award size={32} className="text-gray-200 mx-auto mb-2" />
          <p className="text-sm text-gray-400">No awards recorded yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 border border-gray-200
                        rounded-xl overflow-hidden">
          {awards.map((award) => (
            <div key={award.id}
              className="flex items-center gap-4 px-5 py-4 bg-white">
              <Award size={18} className="text-yellow-500 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800">
                  {award.award_name}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(award.awarded_date).toLocaleDateString('en-KE', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })} · By {award.awarded_by}
                  {award.certificate_number && ` · Cert: ${award.certificate_number}`}
                </p>
                {award.citation && (
                  <p className="text-xs text-gray-500 italic mt-0.5">
                    "{award.citation}"
                  </p>
                )}
              </div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0
                               ${CAT_COLOURS[award.award_category]}`}>
                {CATEGORIES.find(c => c.value === award.award_category)?.label}
              </span>
              {isSuperintendentOrAbove && (
                <button
                  onClick={() => {
                    if (confirm('Remove this award?')) {
                      deleteMutation.mutate(award.id)
                    }
                  }}
                  className="text-gray-300 hover:text-red-500 transition-colors
                             flex-shrink-0"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}