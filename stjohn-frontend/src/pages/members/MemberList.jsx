import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { membersApi } from '../../api/members'
import { divisionsApi } from '../../api/divisions'
import MemberAvatar from '../../components/MemberAvatar'
import StatusBadge from '../../components/StatusBadge'
import RankBadge from '../../components/RankBadge'
import Pagination from '../../components/Pagination'
import { Search, UserPlus, Filter, X } from 'lucide-react'

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'discharged', label: 'Discharged' },
  { value: 'transferred', label: 'Transferred' },
  { value: 'deceased', label: 'Deceased' },
]

export default function MemberList() {
  const { user, isCorpAdmin, isSecretaryOrAbove } = useAuth()
  const navigate = useNavigate()

  // Filter state
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [divisionFilter, setDivisionFilter] = useState('')

  // Load divisions for filter dropdown — corp admin only
  const { data: divisions } = useQuery({
    queryKey: ['divisions', user?.corp_id],
    queryFn: () => divisionsApi.list(user?.corp_id),
    enabled: !!user?.corp_id && isCorpAdmin,
  })

  // Search query — fires when search term is set
  const { data: searchData, isFetching: searchFetching } = useQuery({
    queryKey: ['members', 'search', search, statusFilter, divisionFilter],
    queryFn: () => membersApi.search(search, {
      ...(statusFilter && { status: statusFilter }),
      ...(divisionFilter && { division_id: divisionFilter }),
    }),
    enabled: search.length >= 2,
  })

  // Paginated list query — fires when no search term
  const { data: listData, isFetching: listFetching } = useQuery({
    queryKey: ['members', 'list', page, statusFilter, divisionFilter],
    queryFn: () => membersApi.list({
      page,
      limit: 20,
      ...(statusFilter && { status: statusFilter }),
      ...(divisionFilter && { division_id: divisionFilter }),
    }),
    enabled: search.length < 2,
  })

  const isSearching = search.length >= 2
  const isFetching = isSearching ? searchFetching : listFetching
  const members = isSearching
    ? (searchData ?? [])
    : (listData?.results ?? [])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(searchInput)
    setPage(1)
  }

  const clearSearch = () => {
    setSearch('')
    setSearchInput('')
    setPage(1)
  }

  const clearFilters = () => {
    setStatusFilter('')
    setDivisionFilter('')
    setSearch('')
    setSearchInput('')
    setPage(1)
  }

  const hasActiveFilters = statusFilter || divisionFilter || search

  return (
    <div className="space-y-5">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Members</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {isSearching
              ? `${members.length} result${members.length !== 1 ? 's' : ''} for "${search}"`
              : `${listData?.total ?? 0} members total`
            }
          </p>
        </div>
        {isSecretaryOrAbove && (
          <button
            onClick={() => navigate('/members/new')}
            className="flex items-center gap-2 bg-green-800 hover:bg-green-700
                       text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            <UserPlus size={16} />
            Register Member
          </button>
        )}
      </div>

      {/* Search + filters bar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value)
                if (e.target.value === '') clearSearch()
              }}
              placeholder="Search by name, ID number, membership number or phone…"
              className="w-full pl-9 pr-9 py-2.5 border border-gray-300 rounded-lg text-sm
                         focus:outline-none focus:ring-2 focus:ring-green-600
                         focus:border-transparent placeholder:text-gray-400"
            />
            {searchInput && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400
                           hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="bg-green-800 hover:bg-green-700 text-white px-4 py-2.5
                       rounded-lg text-sm font-medium transition-colors"
          >
            Search
          </button>
        </form>

        {/* Filter row */}
        <div className="flex items-center gap-3 flex-wrap">
          <Filter size={14} className="text-gray-400 flex-shrink-0" />

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2
                       focus:outline-none focus:ring-2 focus:ring-green-600
                       focus:border-transparent text-gray-700"
          >
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          {/* Division filter — corp admin only */}
          {isCorpAdmin && divisions?.length > 0 && (
            <select
              value={divisionFilter}
              onChange={(e) => { setDivisionFilter(e.target.value); setPage(1) }}
              className="text-sm border border-gray-300 rounded-lg px-3 py-2
                         focus:outline-none focus:ring-2 focus:ring-green-600
                         focus:border-transparent text-gray-700"
            >
              <option value="">All divisions</option>
              {divisions.map(div => (
                <option key={div.id} value={div.id}>
                  {div.name}
                </option>
              ))}
            </select>
          )}

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 text-sm text-red-600
                         hover:text-red-800 font-medium"
            >
              <X size={13} />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Member table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {isFetching ? (
          <div className="py-20 text-center text-sm text-gray-400">
            Loading members…
          </div>
        ) : members.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-gray-400 text-sm font-medium">No members found</p>
            <p className="text-gray-300 text-xs mt-1">
              {hasActiveFilters
                ? 'Try adjusting your search or filters'
                : 'Register the first member to get started'
              }
            </p>
          </div>
        ) : (
          <>
            {/* Table header */}
            <div className="grid grid-cols-12 gap-4 px-5 py-3 bg-gray-50
                            border-b border-gray-200 text-xs font-semibold
                            text-gray-500 uppercase tracking-wide">
              <div className="col-span-4">Member</div>
              <div className="col-span-2">Membership No.</div>
              <div className="col-span-2">Rank</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2">Enrolled</div>
            </div>

            {/* Table rows */}
            <div className="divide-y divide-gray-50">
              {members.map((member) => (
                <div
                  key={member.id}
                  onClick={() => navigate(`/members/${member.id}`)}
                  className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center
                             hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  {/* Member name + phone */}
                  <div className="col-span-4 flex items-center gap-3 min-w-0">
                    <MemberAvatar member={member} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {member.full_name}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {member.phone}
                      </p>
                    </div>
                  </div>

                  {/* Membership number */}
                  <div className="col-span-2">
                    <p className="text-xs font-mono text-gray-600">
                      {member.membership_number}
                    </p>
                  </div>

                  {/* Rank */}
                  <div className="col-span-2">
                    <RankBadge rank={member.current_rank} />
                  </div>

                  {/* Status */}
                  <div className="col-span-2">
                    <StatusBadge status={member.status} />
                  </div>

                  {/* Enrolled date */}
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500">
                      {new Date(member.enrolled_date).toLocaleDateString('en-KE', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination — only show on list mode, not search */}
            {!isSearching && listData && (
              <div className="px-5 border-t border-gray-100">
                <Pagination
                  page={listData.page}
                  pages={listData.pages}
                  total={listData.total}
                  limit={20}
                  onPageChange={setPage}
                />
              </div>
            )}
          </>
        )}
      </div>

    </div>
  )
}