import axios from 'axios'

// Use env in Vercel; fallback to production backend when env not set (e.g. on fronthend-comeeti)
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://backend-comeeti.vercel.app/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
}) 

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api

export const authAPI = {
  login: async (phone: string, password: string) => {
    const response = await api.post('/auth/login', { phone, password })
    return response.data
  },
  register: async (name: string, phone: string, password: string) => {
    const response = await api.post('/auth/register', { name, phone, password })
    return response.data
  },
}

export const commissionAPI = {
  getAll: async () => {
    const response = await api.get('/commissions')
    return response.data
  },
  getById: async (id: string) => {
    const response = await api.get(`/commissions/${id}`)
    return response.data
  },
  create: async (data: any) => {
    const response = await api.post('/commissions', data)
    return response.data
  },
  update: async (id: string, data: any) => {
    const response = await api.put(`/commissions/${id}`, data)
    return response.data
  },
  delete: async (id: string) => {
    const response = await api.delete(`/commissions/${id}`)
    return response.data
  },
}

export const paymentAPI = {
  add: async (commissionId: string, data: any) => {
    const response = await api.post(`/payments/${commissionId}`, data)
    return response.data
  },
  approve: async (commissionId: string, paymentIndex: number) => {
    const response = await api.put(`/payments/${commissionId}/${paymentIndex}/approve`)
    return response.data
  },
  reject: async (commissionId: string, paymentIndex: number) => {
    const response = await api.put(`/payments/${commissionId}/${paymentIndex}/reject`)
    return response.data
  },
}
