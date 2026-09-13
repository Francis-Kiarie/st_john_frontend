import client from './client'

export const authApi = {
  login: async (email, password) => {
    const formData = new URLSearchParams()
    formData.append('username', email)
    formData.append('password', password)

    const res = await client.post('/auth/login', formData.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
    return res.data
  },

  getMe: async () => {
    const res = await client.get('/auth/me')
    return res.data
  },

  changePassword: async (current_password, new_password) => {
    const formData = new URLSearchParams()
    formData.append('current_password', current_password)
    formData.append('new_password', new_password)

    const res = await client.post('/auth/change-password', formData.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
    return res.data
  },

  registerUser: async (userData) => {
    const res = await client.post('/auth/register', userData)
    return res.data
  },

  listUsers: async () => {
    const res = await client.get('/auth/users')
    return res.data
  },

  deactivateUser: async (userId) => {
    const res = await client.patch(`/auth/users/${userId}/deactivate`)
    return res.data
  },
}