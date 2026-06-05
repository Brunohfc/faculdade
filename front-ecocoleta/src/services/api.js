import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
})

// Interceptor: attach JWT token to admin requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ecoleta_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor: handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ecoleta_token')
      localStorage.removeItem('ecoleta_user')
      // Redirect to login if on admin page
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// ==================== PUBLIC ====================
export const publicApi = {
  getPontos: () => api.get('/api/public/pontos'),
  getPonto: (id) => api.get(`/api/public/pontos/${id}`),
  getPontosProximos: (lat, lng, raio = 10) =>
    api.get('/api/public/pontos/proximos', { params: { lat, lng, raio } }),
  getTiposEletronicos: () => api.get('/api/public/tipos-eletronicos')
}

// ==================== AUTH ====================
export const authApi = {
  login: (username, password) =>
    api.post('/api/auth/login', { username, password })
}

// ==================== ADMIN ====================
export const adminApi = {
  // Pontos de coleta
  criarPonto: (data) => api.post('/api/admin/pontos', data),
  atualizarPonto: (id, data) => api.put(`/api/admin/pontos/${id}`, data),
  removerPonto: (id) => api.delete(`/api/admin/pontos/${id}`),

  // Tipos eletrônicos
  criarTipo: (data) => api.post('/api/admin/tipos-eletronicos', data),
  removerTipo: (id) => api.delete(`/api/admin/tipos-eletronicos/${id}`)
}

export default api
