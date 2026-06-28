import client from './client'

export const reportsApi = {
  divisionRoll: async (divisionId) => {
    const res = await client.get(`/reports/division/${divisionId}/roll`)
    return res.data
  },

  divisionEfficiency: async (divisionId, year) => {
    const res = await client.get(`/reports/division/${divisionId}/efficiency`, {
      params: { year }
    })
    return res.data
  },

  corpReturn: async (corpId, year) => {
    const res = await client.get(`/reports/corp/${corpId}/return`, {
      params: { year }
    })
    return res.data
  },

  memberProfile: async (memberId) => {
    const res = await client.get(`/reports/member/${memberId}/profile`)
    return res.data
  },
}