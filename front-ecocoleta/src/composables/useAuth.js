import { ref, computed } from 'vue'
import { authApi } from '../services/api'

const user = ref(JSON.parse(localStorage.getItem('ecoleta_user') || 'null'))
const token = ref(localStorage.getItem('ecoleta_token') || null)

export function useAuth() {
  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'ROLE_ADMIN')

  async function login(username, password) {
    const response = await authApi.login(username, password)
    const data = response.data
    token.value = data.token
    user.value = { username: data.username, role: data.role }
    localStorage.setItem('ecoleta_token', data.token)
    localStorage.setItem('ecoleta_user', JSON.stringify(user.value))
    return data
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('ecoleta_token')
    localStorage.removeItem('ecoleta_user')
  }

  return { user, token, isLoggedIn, isAdmin, login, logout }
}
