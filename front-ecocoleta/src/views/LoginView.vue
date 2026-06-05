<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <i class="pi pi-lock" style="font-size:2.5rem;color:var(--eco-green)"></i>
        <h2>Acesso Admin</h2>
        <p>Faça login para gerenciar pontos de coleta e itens</p>
      </div>

      <form @submit.prevent="handleLogin">
        <div class="field">
          <label for="username">Usuário</label>
          <InputText id="username" v-model="username" placeholder="Digite seu usuário"
            :class="{ 'p-invalid': error }" class="w-full" autofocus />
        </div>
        <div class="field">
          <label for="password">Senha</label>
          <Password id="password" v-model="password" placeholder="Digite sua senha"
            :class="{ 'p-invalid': error }" :feedback="false" toggleMask
            inputClass="w-full" class="w-full" />
        </div>

        <Message v-if="error" severity="error" :closable="false" class="login-error">
          {{ error }}
        </Message>

        <Button type="submit" label="Entrar" icon="pi pi-sign-in"
          :loading="loading" class="w-full login-btn" size="large" />
      </form>

      <div class="login-hint">
        <i class="pi pi-info-circle"></i>
        <span>Credenciais padrão: <code>admin</code> / <code>admin123</code></span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useAuth } from '../composables/useAuth'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Message from 'primevue/message'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const { login, isLoggedIn } = useAuth()

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

// If already logged in, redirect
if (isLoggedIn.value) {
  router.replace('/admin/pontos')
}

async function handleLogin() {
  error.value = ''
  if (!username.value.trim() || !password.value.trim()) {
    error.value = 'Preencha todos os campos.'
    return
  }
  loading.value = true
  try {
    await login(username.value.trim(), password.value)
    toast.add({ severity: 'success', summary: 'Bem-vindo!', detail: 'Login realizado com sucesso.', life: 3000 })
    const redirect = route.query.redirect || '/admin/pontos'
    router.push(redirect)
  } catch (err) {
    error.value = err.response?.data?.erro || err.response?.data?.mensagem || 'Credenciais inválidas. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 130px);
  padding: 2rem 1rem;
  background: linear-gradient(135deg, var(--eco-green-bg), var(--eco-brown-bg));
}
.login-card {
  background: white;
  border-radius: 16px;
  padding: 2.5rem;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
}
.login-header {
  text-align: center;
  margin-bottom: 2rem;
}
.login-header h2 {
  color: var(--eco-green-dark);
  margin: 0.75rem 0 0.25rem;
}
.login-header p {
  color: var(--eco-text-secondary);
  font-size: 0.9rem;
}
.field {
  margin-bottom: 1.25rem;
}
.field label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.4rem;
  color: var(--eco-text);
}
.w-full { width: 100%; }
.login-btn { margin-top: 0.5rem; }
.login-error { margin-bottom: 1rem; }
.login-hint {
  margin-top: 1.5rem;
  padding: 0.75rem;
  background: var(--eco-green-bg);
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: var(--eco-text-secondary);
}
.login-hint code {
  background: rgba(46,125,50,0.1);
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  font-weight: 600;
  color: var(--eco-green-dark);
}
</style>
