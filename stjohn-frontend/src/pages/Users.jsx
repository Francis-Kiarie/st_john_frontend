import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../hooks/useAuth'
import { authApi } from '../api/auth'
import { divisionsApi } from '../api/divisions'
import { Plus, UserX, X, ShieldCheck } from 'lucide-react'

const ROLES = [
  { value: 'corp_admin',              label: 'Corp Admin' },
  { value: 'division_superintendent', label: 'Division Superintendent' },
  { value: 'division_secretary',      label: 'Division Secretary' },
  { value: 'viewer',                  label: 'Viewer' },
]

const ROLE_COLOURS = {
  corp_admin:              'bg-purple-100 text-purple-700',
  division_superintendent: 'bg-blue-100 text-blue-700',
  division_secretary:      'bg-green-100 text-green-700',
  viewer:                  'bg-gray-100 text-gray-600',
}

const DIVISION_ROLES = [
  'division_superintendent',
  'division_secretary',
  'viewer',
]

function UserForm({ corpId, divisions, onDone }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'division_secretary',
    corp_id: null,
    division_id: '',
  })
  const [errors, setErrors] = useState({})
  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const mutation = useMutation({
    mutationFn: (data) => authApi.registerUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      onDone()
    },
  })

  const needsDivision = DIVISION_ROLES.includes(form.role)
  const needsCorp = form.role === 'corp_admin'

  const submit = (e) => {
    e.preventDefault()
    const e2 = {}
    if (!form.full_name.trim()) e2.full_name = 'Required'
    if (!form.email.trim()) e2.email = 'Required'
    if (!form.password || form.password.length < 8)
      e2.password = 'Password must be at least 8 characters'
    if (needsDivision && !form.division_id) e2.division_id = 'Select a division'
    setErrors(e2)
    if (Object.keys(e2).length) return

    mutation.mutate({
      full_name: form.full_name,
      email: form.email,
      password: form.password,
      role: form.role,
      corp_id: needsCorp ? corpId : null,
      division_id: needsDivision ? form.division_id : null,
    })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-800">New User</h2>
        <button onClick={onDone} className="text-gray-400 hover:text-gray-600">
          <X size={18} />
        </button>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Full Name *
            </label>
            <input type="text" value={form.full_name} onChange={set('full_name')}
              placeholder="Full name"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
                          focus:outline-none focus:ring-2 focus:ring-green-600
                          ${errors.full_name ? 'border-red-400' : 'border-gray-300'}`} />
            {errors.full_name && (
              <p className="text-xs text-red-600 mt-1">{errors.full_name}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Email *
            </label>
            <input type="email" value={form.email} onChange={set('email')}
              placeholder="email@example.com"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
                          focus:outline-none focus:ring-2 focus:ring-green-600
                          ${errors.email ? 'border-red-400' : 'border-gray-300'}`} />
            {errors.email && (
              <p className="text-xs text-red-600 mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Password *
            </label>
            <input type="password" value={form.password} onChange={set('password')}
              placeholder="Min. 8 characters"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
                          focus:outline-none focus:ring-2 focus:ring-green-600
                          ${errors.password ? 'border-red-400' : 'border-gray-300'}`} />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Role *
            </label>
            <select value={form.role} onChange={set('role')}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg
                         text-sm focus:outline-none focus:ring-2 focus:ring-green-600">
              {ROLES.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {needsDivision && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Division *
              </label>
              <select value={form.division_id} onChange={set('division_id')}
                className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
                            focus:outline-none focus:ring-2 focus:ring-green-600
                            ${errors.division_id ? 'border-red-400' : 'border-gray-300'}`}>
                <option value="">Select division…</option>
                {divisions?.map(div => (
                  <option key={div.id} value={div.id}>
                    {div.name}
                  </option>
                ))}
              </select>
              {errors.division_id && (
                <p className="text-xs text-red-600 mt-1">{errors.division_id}</p>
              )}
            </div>
          )}

          {needsCorp && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Corp
              </label>
              <input disabled value="Current Corp"
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg
                           text-sm bg-gray-50 text-gray-500" />
            </div>
          )}

        </div>

        {mutation.isError && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <p className="text-sm text-red-700">
              {mutation.error?.response?.data?.detail ?? 'Failed to create user'}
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
            {mutation.isPending ? 'Creating…' : 'Create User'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function Users() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)

  const { data: divisions } = useQuery({
    queryKey: ['divisions', user?.corp_id],
    queryFn: () => divisionsApi.list(user?.corp_id),
    enabled: !!user?.corp_id,
  })

  // We fetch users via /auth/me — note: the backend doesn't have
  // a list users endpoint yet so we build it now
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => authApi.listUsers(),
  })

  const deactivateMutation = useMutation({
    mutationFn: (userId) => authApi.deactivateUser(userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })

  return (
    <div className="space-y-5 max-w-4xl mx-auto">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            System users and their access roles
          </p>
        </div>
        {!showForm && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                       text-white text-sm font-medium px-4 py-2.5 rounded-lg
                       transition-colors">
            <Plus size={15} /> New User
          </button>
        )}
      </div>

      {showForm && (
        <UserForm
          corpId={user?.corp_id}
          divisions={divisions}
          onDone={() => setShowForm(false)}
        />
      )}

      {isLoading ? (
        <p className="text-center py-12 text-gray-400 text-sm">Loading…</p>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50
                          border-b border-gray-200 text-xs font-semibold
                          text-gray-500 uppercase tracking-wide">
            <div className="col-span-4">User</div>
            <div className="col-span-3">Role</div>
            <div className="col-span-3">Scope</div>
            <div className="col-span-2 text-center">Actions</div>
          </div>

          <div className="divide-y divide-gray-50">
            {users.map((u) => (
              <div key={u.id}
                className="grid grid-cols-12 gap-4 px-6 py-4 items-center">

                {/* User info */}
                <div className="col-span-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex
                                    items-center justify-center flex-shrink-0">
                      <span className="text-green-800 font-semibold text-xs">
                        {u.full_name?.charAt(0)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {u.full_name}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {u.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Role */}
                <div className="col-span-3">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full
                                   ${ROLE_COLOURS[u.role]}`}>
                    {ROLES.find(r => r.value === u.role)?.label ?? u.role}
                  </span>
                </div>

                {/* Scope */}
                <div className="col-span-3">
                  <p className="text-xs text-gray-500">
                    {u.role === 'corp_admin' ? 'All divisions' : 'Division only'}
                  </p>
                </div>

                {/* Actions */}
                <div className="col-span-2 flex items-center justify-center gap-2">
                  {u.is_active ? (
                    <span className="text-xs text-green-600 font-medium
                                     flex items-center gap-1">
                      <ShieldCheck size={13} /> Active
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400">Inactive</span>
                  )}

                  {u.id !== user?.id && u.is_active && (
                    <button
                      onClick={() => {
                        if (confirm(
                          `Deactivate ${u.full_name}? They will no longer be able to log in.`
                        )) {
                          deactivateMutation.mutate(u.id)
                        }
                      }}
                      className="text-gray-300 hover:text-red-500
                                 transition-colors ml-1"
                      title="Deactivate user"
                    >
                      <UserX size={15} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}