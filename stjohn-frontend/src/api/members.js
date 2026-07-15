import client from './client'

export const membersApi = {
  list: async ({ page = 1, limit = 50, division_id, corp_id, status } = {}) => {
    const params = { page, limit }
    if (division_id && division_id !== 'undefined') params.division_id = division_id
    if (corp_id && corp_id !== 'undefined') params.corp_id = corp_id
    if (status && status !== '') params.status = status
    const res = await client.get('/members/', { params })
    return res.data
  },

  search: async (q, filters = {}) => {
    const res = await client.get('/members/search', { params: { q, ...filters } })
    return res.data
  },

  get: async (id) => {
    const res = await client.get(`/members/${id}`)
    return res.data
  },

  create: async (data) => {
    const res = await client.post('/members/', data)
    return res.data
  },

  update: async (id, data) => {
    const res = await client.patch(`/members/${id}`, data)
    return res.data
  },

  // Status
  changeStatus: async (id, data) => {
    const res = await client.post(`/members/${id}/status`, data)
    return res.data
  },

  getStatusHistory: async (id) => {
    const res = await client.get(`/members/${id}/status/history`)
    return res.data
  },

  // Photo
  uploadPhoto: async (id, file) => {
    const formData = new FormData()
    formData.append('file', file)
    const res = await client.post(`/members/${id}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data
  },

  deletePhoto: async (id) => {
    const res = await client.delete(`/members/${id}/photo`)
    return res.data
  },

  // Duties
  logDuty: async (id, data) => {
    const res = await client.post(`/members/${id}/duties`, data)
    return res.data
  },

  getDuties: async (id, year) => {
    const params = year ? { year } : {}
    const res = await client.get(`/members/${id}/duties`, { params })
    return res.data
  },

  // Efficiency
  getEfficiency: async (id) => {
    const res = await client.get(`/members/${id}/efficiency`)
    return res.data
  },

  assessEfficiency: async (id, data) => {
    const res = await client.post(`/members/${id}/efficiency/assess`, data)
    return res.data
  },

  // Ranks
  promote: async (id, data) => {
    const res = await client.post(`/members/${id}/rank`, data)
    return res.data
  },

  getRankHistory: async (id) => {
    const res = await client.get(`/members/${id}/rank/history`)
    return res.data
  },

  // Awards
  addAward: async (id, data) => {
    const res = await client.post(`/members/${id}/awards`, data)
    return res.data
  },

  getAwards: async (id) => {
    const res = await client.get(`/members/${id}/awards`)
    return res.data
  },

  deleteAward: async (memberId, awardId) => {
    const res = await client.delete(`/members/${memberId}/awards/${awardId}`)
    return res.data
  },
}