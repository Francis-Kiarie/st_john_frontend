import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../../hooks/useAuth'
import { membersApi } from '../../api/members'
import { divisionsApi } from '../../api/divisions'
import { ChevronLeft, Save, Upload, X, CheckCircle } from 'lucide-react'

// ── Reusable form field components ────────────────────────────────────────────

function Field({ label, error, required, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  )
}

function Input({ error, ...props }) {
  return (
    <input
      {...props}
      className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
        focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent
        placeholder:text-gray-400 transition-shadow
        ${error ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
    />
  )
}

function Select({ error, children, ...props }) {
  return (
    <select
      {...props}
      className={`w-full px-3.5 py-2.5 border rounded-lg text-sm
        focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent
        text-gray-700 transition-shadow
        ${error ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}
    >
      {children}
    </select>
  )
}

function SectionHeader({ step, title, desc }) {
  return (
    <div className="flex items-start gap-4 mb-5">
      <div className="w-8 h-8 rounded-full bg-green-800 text-white text-sm
                      font-bold flex items-center justify-center flex-shrink-0">
        {step}
      </div>
      <div>
        <h2 className="font-semibold text-gray-800">{title}</h2>
        <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function MemberNew() {
  const { user, isCorpAdmin } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Form state
  const [form, setForm] = useState({
    division_id: user?.division_id ?? '',
    full_name: '',
    id_number: '',
    date_of_birth: '',
    gender: '',
    phone: '',
    email: '',
    address: '',
    employer_or_school: '',
    next_of_kin_name: '',
    next_of_kin_phone: '',
    next_of_kin_relation: '',
    enrolled_date: new Date().toISOString().split('T')[0],
    specialist_track: 'none',
    declaration_signed: false,
    medically_fit: true,
    registration_fee_paid_date: '',
  })

  const [errors, setErrors] = useState({})
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [successMember, setSuccessMember] = useState(null)

  // Load divisions for dropdown — corp admin picks division manually
  const { data: divisions } = useQuery({
    queryKey: ['divisions', user?.corp_id],
    queryFn: () => divisionsApi.list(user?.corp_id),
    enabled: !!user?.corp_id && isCorpAdmin,
  })

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: (data) => membersApi.create(data),
    onSuccess: async (member) => {
      // Upload photo if one was selected
      if (photoFile) {
        try {
          await membersApi.uploadPhoto(member.id, photoFile)
        } catch {
          // Photo upload failure is non-fatal
          console.warn('Photo upload failed — member registered without photo')
        }
      }
      // Invalidate member list cache
      queryClient.invalidateQueries({ queryKey: ['members'] })
      setSuccessMember(member)
    },
  })

  // Field change handler
  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm(prev => ({ ...prev, [field]: value }))
    // Clear error on change
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  // Photo handler
  const handlePhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrors(prev => ({ ...prev, photo: 'Only JPEG, PNG or WebP allowed' }))
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, photo: 'File must be under 5MB' }))
      return
    }
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    setErrors(prev => ({ ...prev, photo: '' }))
  }

  const removePhoto = () => {
    setPhotoFile(null)
    setPhotoPreview(null)
  }

  // Validation
  const validate = () => {
    const e = {}
    if (!form.division_id)    e.division_id = 'Division is required'
    if (!form.full_name.trim()) e.full_name = 'Full name is required'
    if (!form.id_number.trim()) e.id_number = 'ID number is required'
    if (!form.date_of_birth)  e.date_of_birth = 'Date of birth is required'
    if (!form.gender)         e.gender = 'Gender is required'
    if (!form.phone.trim())   e.phone = 'Phone number is required'
    if (!form.enrolled_date)  e.enrolled_date = 'Enrolled date is required'
    if (!form.declaration_signed) e.declaration_signed = 'Member must sign the declaration'

    // Age check — must be 18-74 for adult
    if (form.date_of_birth) {
      const age = Math.floor(
        (new Date() - new Date(form.date_of_birth)) / (365.25 * 24 * 60 * 60 * 1000)
      )
      if (age < 12) e.date_of_birth = 'Member must be at least 12 years old'
      if (age > 74) e.date_of_birth = 'Member must be 74 years old or younger'
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      ...form,
      registration_fee_paid_date: form.registration_fee_paid_date || null,
      email: form.email || null,
      address: form.address || null,
      employer_or_school: form.employer_or_school || null,
      next_of_kin_name: form.next_of_kin_name || null,
      next_of_kin_phone: form.next_of_kin_phone || null,
      next_of_kin_relation: form.next_of_kin_relation || null,
    }
    registerMutation.mutate(payload)
  }

  // ── Success screen ──────────────────────────────────────────────────────────
  if (successMember) {
    return (
      <div className="max-w-md mx-auto mt-16 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center
                        justify-center mx-auto mb-4">
          <CheckCircle size={32} className="text-green-600" />
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">Member Registered</h1>
        <p className="text-gray-500 text-sm mb-2">
          {successMember.full_name} has been successfully enrolled.
        </p>
        <p className="font-mono text-green-700 font-semibold text-lg mb-6">
          {successMember.membership_number}
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate(`/members/${successMember.id}`)}
            className="bg-green-800 hover:bg-green-700 text-white px-5 py-2.5
                       rounded-lg text-sm font-medium transition-colors"
          >
            View Member Profile
          </button>
          <button
            onClick={() => {
              setSuccessMember(null)
              setForm(prev => ({
                ...prev,
                full_name: '', id_number: '', date_of_birth: '',
                gender: '', phone: '', email: '', address: '',
                employer_or_school: '', next_of_kin_name: '',
                next_of_kin_phone: '', next_of_kin_relation: '',
                declaration_signed: false,
                registration_fee_paid_date: '',
              }))
              setPhotoFile(null)
              setPhotoPreview(null)
            }}
            className="border border-gray-300 hover:bg-gray-50 text-gray-700
                       px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            Register Another
          </button>
        </div>
      </div>
    )
  }

  // ── Registration form ───────────────────────────────────────────────────────
  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/members')}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Register New Member</h1>
          <p className="text-sm text-gray-500">Complete all required fields marked with *</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Section 1 — Assignment */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <SectionHeader
            step="1"
            title="Division Assignment"
            desc="Which division is this member joining?"
          />
          <Field label="Division" error={errors.division_id} required>
            {isCorpAdmin ? (
              <Select
                value={form.division_id}
                onChange={set('division_id')}
                error={errors.division_id}
              >
                <option value="">Select a division…</option>
                {divisions?.map(div => (
                  <option key={div.id} value={div.id}>
                    {div.name} ({div.division_code})
                  </option>
                ))}
              </Select>
            ) : (
              // Non-admin — division is fixed to their own
              <input
                disabled
                value={divisions?.find(d => d.id === user?.division_id)?.name ?? 'Your Division'}
                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg
                           text-sm bg-gray-50 text-gray-500"
              />
            )}
          </Field>
        </div>

        {/* Section 2 — Personal details */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <SectionHeader
            step="2"
            title="Personal Details"
            desc="Member's personal information as per their national ID"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Field label="Full Name" error={errors.full_name} required>
                <Input
                  type="text"
                  value={form.full_name}
                  onChange={set('full_name')}
                  error={errors.full_name}
                  placeholder="As it appears on national ID"
                />
              </Field>
            </div>

            <Field label="National ID Number" error={errors.id_number} required>
              <Input
                type="text"
                value={form.id_number}
                onChange={set('id_number')}
                error={errors.id_number}
                placeholder="e.g. 30455972"
              />
            </Field>

            <Field label="Date of Birth" error={errors.date_of_birth} required>
              <Input
                type="date"
                value={form.date_of_birth}
                onChange={set('date_of_birth')}
                error={errors.date_of_birth}
              />
            </Field>

            <Field label="Gender" error={errors.gender} required>
              <Select
                value={form.gender}
                onChange={set('gender')}
                error={errors.gender}
              >
                <option value="">Select…</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </Select>
            </Field>

            <Field label="Phone Number" error={errors.phone} required>
              <Input
                type="tel"
                value={form.phone}
                onChange={set('phone')}
                error={errors.phone}
                placeholder="e.g. 0712345678"
              />
            </Field>

            <Field label="Email Address" error={errors.email}>
              <Input
                type="email"
                value={form.email}
                onChange={set('email')}
                error={errors.email}
                placeholder="optional"
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Physical Address" error={errors.address}>
                <Input
                  type="text"
                  value={form.address}
                  onChange={set('address')}
                  error={errors.address}
                  placeholder="Town / Estate"
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field label="Employer / School" error={errors.employer_or_school}>
                <Input
                  type="text"
                  value={form.employer_or_school}
                  onChange={set('employer_or_school')}
                  error={errors.employer_or_school}
                  placeholder="Where the member works or studies"
                />
              </Field>
            </div>
          </div>
        </div>

        {/* Section 3 — Next of kin */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <SectionHeader
            step="3"
            title="Next of Kin"
            desc="Emergency contact details"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Field label="Next of Kin Name" error={errors.next_of_kin_name}>
                <Input
                  type="text"
                  value={form.next_of_kin_name}
                  onChange={set('next_of_kin_name')}
                  error={errors.next_of_kin_name}
                  placeholder="Full name"
                />
              </Field>
            </div>
            <Field label="Next of Kin Phone" error={errors.next_of_kin_phone}>
              <Input
                type="tel"
                value={form.next_of_kin_phone}
                onChange={set('next_of_kin_phone')}
                error={errors.next_of_kin_phone}
                placeholder="e.g. 0712345678"
              />
            </Field>
            <Field label="Relationship" error={errors.next_of_kin_relation}>
              <Select
                value={form.next_of_kin_relation}
                onChange={set('next_of_kin_relation')}
                error={errors.next_of_kin_relation}
              >
                <option value="">Select…</option>
                <option value="Parent">Parent</option>
                <option value="Spouse">Spouse</option>
                <option value="Sibling">Sibling</option>
                <option value="Child">Child</option>
                <option value="Guardian">Guardian</option>
                <option value="Other">Other</option>
              </Select>
            </Field>
          </div>
        </div>

        {/* Section 4 — St. John details */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <SectionHeader
            step="4"
            title="St. John Details"
            desc="Membership and brigade-specific information"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Enrolled Date" error={errors.enrolled_date} required>
              <Input
                type="date"
                value={form.enrolled_date}
                onChange={set('enrolled_date')}
                error={errors.enrolled_date}
              />
            </Field>

            <Field label="Registration Fee Paid Date" error={errors.registration_fee_paid_date}>
              <Input
                type="date"
                value={form.registration_fee_paid_date}
                onChange={set('registration_fee_paid_date')}
                error={errors.registration_fee_paid_date}
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Specialist Track" error={errors.specialist_track}>
                <Select
                  value={form.specialist_track}
                  onChange={set('specialist_track')}
                  error={errors.specialist_track}
                >
                  <option value="none">None</option>
                  <option value="med_student">Medical Student</option>
                  <option value="registered_surgeon">Registered Surgeon</option>
                  <option value="nursing_student">Nursing Student</option>
                  <option value="registered_nursing_officer">Registered Nursing Officer</option>
                  <option value="emt_student">EMT Student</option>
                  <option value="registered_paramedic">Registered Paramedic</option>
                </Select>
              </Field>
            </div>

            {/* Checkboxes */}
            <div className="sm:col-span-2 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.medically_fit}
                  onChange={set('medically_fit')}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-700
                             focus:ring-green-600"
                />
                <span className="text-sm text-gray-700">
                  Member is medically fit to undertake Brigade duties
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.declaration_signed}
                  onChange={set('declaration_signed')}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-green-700
                             focus:ring-green-600"
                />
                <span className="text-sm text-gray-700">
                  Member has signed the declaration form agreeing to abide by the
                  Brigade General Regulations <span className="text-red-500">*</span>
                </span>
              </label>
              {errors.declaration_signed && (
                <p className="text-xs text-red-600">{errors.declaration_signed}</p>
              )}
            </div>
          </div>
        </div>

        {/* Section 5 — Photo */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <SectionHeader
            step="5"
            title="Member Photo"
            desc="Optional — JPEG, PNG or WebP, max 5MB. Will be resized to 800px."
          />

          {photoPreview ? (
            <div className="flex items-center gap-4">
              <img
                src={photoPreview}
                alt="Preview"
                className="w-24 h-24 rounded-xl object-cover border border-gray-200"
              />
              <div>
                <p className="text-sm font-medium text-gray-700">{photoFile?.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {(photoFile?.size / 1024).toFixed(0)} KB
                </p>
                <button
                  type="button"
                  onClick={removePhoto}
                  className="flex items-center gap-1 text-xs text-red-600
                             hover:text-red-800 mt-2"
                >
                  <X size={12} /> Remove photo
                </button>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-32
                              border-2 border-dashed border-gray-300 rounded-xl
                              cursor-pointer hover:border-green-500 hover:bg-green-50
                              transition-colors">
              <Upload size={24} className="text-gray-400 mb-2" />
              <span className="text-sm text-gray-500">Click to upload photo</span>
              <span className="text-xs text-gray-400 mt-1">JPEG, PNG, WebP · max 5MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhoto}
                className="hidden"
              />
            </label>
          )}
          {errors.photo && (
            <p className="text-xs text-red-600 mt-2">{errors.photo}</p>
          )}
        </div>

        {/* API error */}
        {registerMutation.isError && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4">
            <p className="text-sm text-red-700 font-medium">Registration failed</p>
            <p className="text-xs text-red-600 mt-1">
              {registerMutation.error?.response?.data?.detail
                ?? 'An unexpected error occurred. Please try again.'}
            </p>
          </div>
        )}

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pb-6">
          <button
            type="button"
            onClick={() => navigate('/members')}
            className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm
                       font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={registerMutation.isPending}
            className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                       disabled:opacity-60 text-white px-6 py-2.5 rounded-lg
                       text-sm font-medium transition-colors"
          >
            {registerMutation.isPending ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10"
                    stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Registering…
              </>
            ) : (
              <>
                <Save size={15} />
                Register Member
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  )
}