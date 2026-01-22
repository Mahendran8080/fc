import axios from 'axios'

const API_URL = 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth functions
export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password })
  if (response.data.success && response.data.data.user.role === 'admin') {
    localStorage.setItem('adminToken', response.data.data.token)
    localStorage.setItem('adminUser', JSON.stringify(response.data.data.user))
    return response.data
  } else {
    throw new Error('Access denied. Admin privileges required.')
  }
}

export const logout = () => {
  localStorage.removeItem('adminToken')
  localStorage.removeItem('adminUser')
}

export const getAuthToken = () => {
  return localStorage.getItem('adminToken')
}

export const getCurrentUser = () => {
  const user = localStorage.getItem('adminUser')
  return user ? JSON.parse(user) : null
}

export default api