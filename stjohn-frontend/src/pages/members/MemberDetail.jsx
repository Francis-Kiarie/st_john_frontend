import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { membersApi } from '../../api/members'
import { useAuth } from '../../hooks/useAuth'
import MemberAvatar from '../../components/MemberAvatar'
import StatusBadge from '../../components/StatusBadge'
import RankBadge from '../../components/RankBadge'
import DutiesTab from './tabs/DutiesTab'
import RanksTab from './tabs/RanksTab'
import EfficiencyTab from './tabs/EfficiencyTab'
import AwardsTab from './tabs/AwardsTab'
import StatusHistoryTab from './tabs/StatusHistoryTab'
import { ChevronLeft, Upload } from 'lucide-react'

const TABS = [
  { id: 'overview',       label: 'Overview' },
  { id: 'duties',         label: 'Duties' },
  { id: 'ranks',          label: 'Ranks' },
  { id: 'efficiency',     label: 'Efficiency' },
  { id: 'awards',         label: 'Awards' },
  { id: 'status-history', label: 'Status History' },
]

function OverviewTab({ member }) {
  const fields = [
    { label: 'Full Name',        value: member.full_name },
    { label: 'Membership No.',   value: member.membership_number },
    { label: 'National ID',      value: member.id_number },
    { label: 'Date of Birth',    value: new Date(member.date_of_birth)
        .toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' }) },
    { label: 'Gender',           value: member.gender },
    { label: 'Phone',            value: member.phone },
    { label: 'Email',            value: member.email ?? '—' },
    { label: 'Address',          value: member.address ?? '—' },
    { label: 'Employer / School',value: member.employer_or_school ?? '—' },
    { label: 'Next of Kin',      value: member.next_of_kin_name ?? '—' },
    { label: 'NOK Phone',        value: member.next_of_kin_phone ?? '—' },
    { label: 'NOK Relation',     value: member.next_of_kin_relation ?? '—' },
    { label: 'Enrolled Date',    value: new Date(member.enrolled_date)
        .toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' }) },
    { label: 'Specialist Track', value: member.specialist_track?.replace(/_/g, ' ') },
    { label: 'Declaration Signed', value: member.declaration_signed ? 'Yes' : 'No' },
    { label: 'Medically Fit',    value: member.medically_fit ? 'Yes' : 'No' },
    { label: 'Registration Fee Paid',
      value: member.registration_fee_paid_date
        ? new Date(member.registration_fee_paid_date).toLocaleDateString('en-KE', {
            day: 'numeric', month: 'long', year: 'numeric'
          })
        : '—' },
  ]

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0
                      sm:divide-x divide-gray-100">
        <div className="divide-y divide-gray-50">
          {fields.slice(0, Math.ceil(fields.length / 2)).map(({ label, value }) => (
            <div key={label} className="px-5 py-3.5">
              <p className="text-xs text-gray-400 font-medium">{label}</p>
              <p className="text-sm text-gray-800 mt-0.5 capitalize">{value}</p>
            </div>
          ))}
        </div>
        <div className="divide-y divide-gray-50">
          {fields.slice(Math.ceil(fields.length / 2)).map(({ label, value }) => (
            <div key={label} className="px-5 py-3.5">
              <p className="text-xs text-gray-400 font-medium">{label}</p>
              <p className="text-sm text-gray-800 mt-0.5 capitalize">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function MemberDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isSecretaryOrAbove } = useAuth()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('overview')

  const { data: member, isLoading, isError } = useQuery({
    queryKey: ['member', id],
    queryFn: () => membersApi.get(id),
  })

  const photoMutation = useMutation({
    mutationFn: (file) => membersApi.uploadPhoto(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['member', id] }),
  })

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (file) photoMutation.mutate(file)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-gray-400 text-sm">Loading member…</p>
      </div>
    )
  }

  if (isError || !member) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 font-medium">Member not found</p>
        <button onClick={() => navigate('/members')}
          className="text-sm text-green-700 mt-2 hover:underline">
          Back to members
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5 max-w-4xl mx-auto">

      {/* Back button */}
      <button onClick={() => navigate('/members')}
        className="flex items-center gap-1.5 text-sm text-gray-500
                   hover:text-gray-700 transition-colors">
        <ChevronLeft size={16} /> Back to Members
      </button>

      {/* Profile header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-start gap-5">

          {/* Photo */}
          <div className="relative flex-shrink-0">
            <MemberAvatar member={member} size="xl" />
            {isSecretaryOrAbove && (
              <label className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-800
                                hover:bg-green-700 rounded-full flex items-center
                                justify-center cursor-pointer transition-colors
                                border-2 border-white"
                title="Change photo">
                <Upload size={12} className="text-white" />
                <input type="file" accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange} className="hidden" />
              </label>
            )}
            {photoMutation.isPending && (
              <div className="absolute inset-0 bg-white/70 rounded-full
                              flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-green-600
                                border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {member.full_name}
                </h1>
                <p className="font-mono text-green-700 font-semibold text-sm mt-0.5">
                  {member.membership_number}
                </p>
              </div>
              <StatusBadge status={member.status} />
            </div>
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <RankBadge rank={member.current_rank} />
              {member.specialist_track !== 'none' && (
                <span className="text-xs bg-purple-100 text-purple-700 px-2.5
                                 py-0.5 rounded-full font-medium capitalize">
                  {member.specialist_track?.replace(/_/g, ' ')}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
              <div>
                <p className="text-xs text-gray-400">Phone</p>
                <p className="text-sm text-gray-700">{member.phone}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">ID Number</p>
                <p className="text-sm text-gray-700">{member.id_number}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Enrolled</p>
                <p className="text-sm text-gray-700">
                  {new Date(member.enrolled_date).toLocaleDateString('en-KE', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-1 overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap
                         border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-green-700 text-green-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      <div>
        {activeTab === 'overview' && <OverviewTab member={member} />}
        {activeTab === 'duties' && <DutiesTab memberId={id} />}
        {activeTab === 'ranks' && (
          <RanksTab memberId={id} currentRank={member.current_rank} />
        )}
        {activeTab === 'efficiency' && <EfficiencyTab memberId={id} />}
        {activeTab === 'awards' && <AwardsTab memberId={id} />}
        {activeTab === 'status-history' && (
          <StatusHistoryTab memberId={id} currentStatus={member.status} />
        )}
      </div>

    </div>
  )
}