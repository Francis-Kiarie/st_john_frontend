import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '../hooks/useAuth'
import { authApi } from '../api/auth'
import { CheckCircle } from 'lucide-react'

const ROLE_LABELS = {
  corp_admin:              'Corp Administrator',
  division_superintendent: 'Division Superintendent',
  division_secretary:      'Division Secretary',
  viewer:                  'Viewer',
}

export default function Account() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)

  const set = (f) => (e) => {
    setForm(p => ({ ...p, [f]: e.target.value }))
    setErrors(p => ({ ...p, [f]: '' }))
    setSuccess(false)
  }

  const mutation = useMutation({
    mutationFn: (data) => authApi.changePassword(
      data.current_password,
      data.new_password
    ),
    onSuccess: () => {
      setSuccess(true)
      setForm({ current_password: '', new_password: '', confirm_password: '' })
    },
    onError: (err) => {
      setErrors({
        current_password:
          err.response?.data?.detail ?? 'Current password is incorrect'
      })
    },
  })

  const submit = (e) => {
    e.preventDefault()
    const e2 = {}
    if (!form.current_password) e2.current_password = 'Required'
    if (!form.new_password || form.new_password.length < 8)
      e2.new_password = 'At least 8 characters'
    if (form.new_password !== form.confirm_password)
      e2.confirm_password = 'Passwords do not match'
    setErrors(e2)
    if (Object.keys(e2).length) return
    mutation.mutate(form)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      <div>
        <h1 className="text-xl font-bold text-gray-900">My Account</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Your profile and security settings
        </p>
      </div>

      {/* Profile card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Profile</h2>
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-full bg-green-100 flex items-center
                          justify-center flex-shrink-0">
            <span className="text-green-800 font-bold text-xl">
              {user?.full_name?.charAt(0)}
            </span>
          </div>
          <div>
            <p className="font-semibold text-gray-900">{user?.full_name}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-lg px-4 py-3">
            <p className="text-xs text-gray-400 font-medium">Role</p>
            <p className="text-sm text-gray-800 mt-0.5">
              {ROLE_LABELS[user?.role] ?? user?.role}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg px-4 py-3">
            <p className="text-xs text-gray-400 font-medium">Account Status</p>
            <p className="text-sm text-green-700 font-medium mt-0.5">Active</p>
          </div>
          <div className="bg-gray-50 rounded-lg px-4 py-3 sm:col-span-2">
            <p className="text-xs text-gray-400 font-medium">Email</p>
            <p className="text-sm text-gray-800 mt-0.5">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Change Password</h2>

        {success && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200
                          rounded-lg px-4 py-3 mb-4">
            <CheckCircle size={16} className="text-green-600" />
            <p className="text-sm text-green-700 font-medium">
              Password updated successfully.
            </p>
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Current Password *
            </label>
            <input type="password"
              value={form.current_password}
              onChange={set('current_password')}
              placeholder="••••••••"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
                          focus:outline-none focus:ring-2 focus:ring-green-600
                          ${errors.current_password
                            ? 'border-red-400 bg-red-50'
                            : 'border-gray-300'}`} />
            {errors.current_password && (
              <p className="text-xs text-red-600 mt-1">
                {errors.current_password}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              New Password *
            </label>
            <input type="password"
              value={form.new_password}
              onChange={set('new_password')}
              placeholder="Min. 8 characters"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
                          focus:outline-none focus:ring-2 focus:ring-green-600
                          ${errors.new_password
                            ? 'border-red-400 bg-red-50'
                            : 'border-gray-300'}`} />
            {errors.new_password && (
              <p className="text-xs text-red-600 mt-1">{errors.new_password}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Confirm New Password *
            </label>
            <input type="password"
              value={form.confirm_password}
              onChange={set('confirm_password')}
              placeholder="Repeat new password"
              className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
                          focus:outline-none focus:ring-2 focus:ring-green-600
                          ${errors.confirm_password
                            ? 'border-red-400 bg-red-50'
                            : 'border-gray-300'}`} />
            {errors.confirm_password && (
              <p className="text-xs text-red-600 mt-1">
                {errors.confirm_password}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={mutation.isPending}
              className="px-6 py-2.5 bg-green-800 hover:bg-green-700 text-white
                         rounded-lg text-sm font-medium disabled:opacity-60
                         transition-colors">
              {mutation.isPending ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

    </div>
  )
}