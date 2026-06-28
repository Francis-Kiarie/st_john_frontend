import client from './client'

export const divisionsApi = {
  list: async (corp_id) => {
    const params = corp_id ? { corp_id } : {}
    const res = await client.get('/divisions/', { params })
    return res.data
  },

  get: async (id) => {
    const res = await client.get(`/divisions/${id}`)
    return res.data
  },

  create: async (data) => {
    const res = await client.post('/divisions/', data)
    return res.data
  },

  update: async (id, data) => {
    const res = await client.patch(`/divisions/${id}`, data)
    return res.data
  },
}