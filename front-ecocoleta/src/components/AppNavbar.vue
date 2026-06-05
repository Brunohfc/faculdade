<template>
  <nav class="navbar">
    <div class="navbar-container">
      <router-link to="/" class="navbar-brand">
        <i class="pi pi-globe" style="font-size:1.5rem"></i>
        <span class="brand-text">Eco<strong>Leta</strong></span>
      </router-link>

      <button class="mobile-toggle" @click="menuOpen = !menuOpen" aria-label="Menu">
        <i :class="menuOpen ? 'pi pi-times' : 'pi pi-bars'" style="font-size:1.3rem"></i>
      </button>

      <ul class="navbar-links" :class="{ open: menuOpen }">
        <li><router-link to="/" @click="menuOpen = false">
          <i class="pi pi-home"></i> Início
        </router-link></li>
        <li><router-link to="/pontos" @click="menuOpen = false">
          <i class="pi pi-map-marker"></i> Pontos de Coleta
        </router-link></li>
        <li><router-link to="/cadastro" @click="menuOpen = false">
          <i class="pi pi-plus-circle"></i> Cadastrar Ponto
        </router-link></li>

        <template v-if="isLoggedIn">
          <li class="nav-divider"></li>
          <li><router-link to="/admin/pontos" @click="menuOpen = false">
            <i class="pi pi-cog"></i> Gerenciar Pontos
          </router-link></li>
          <li><router-link to="/admin/itens" @click="menuOpen = false">
            <i class="pi pi-list"></i> Gerenciar Itens
          </router-link></li>
          <li>
            <button class="nav-logout" @click="handleLogout">
              <i class="pi pi-sign-out"></i> Sair
            </button>
          </li>
        </template>
        <template v-else>
          <li><router-link to="/login" @click="menuOpen = false" class="nav-login-btn">
            <i class="pi pi-sign-in"></i> Admin
          </router-link></li>
        </template>
      </ul>
    </div>
  </nav>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const { isLoggedIn, logout } = useAuth()
const router = useRouter()
const menuOpen = ref(false)

function handleLogout() {
  logout()
  menuOpen.value = false
  router.push('/')
}
</script>

<style scoped>
.navbar {
  background: linear-gradient(135deg, var(--eco-green-dark), var(--eco-green));
  color: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  position: sticky;
  top: 0;
  z-index: 1000;
}
.navbar-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1rem;
  height: 60px;
}
.navbar-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  font-size: 1.3rem;
}
.brand-text { letter-spacing: 1px; }

.mobile-toggle {
  display: none;
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0.5rem;
}

.navbar-links {
  display: flex;
  list-style: none;
  align-items: center;
  gap: 0.25rem;
}
.navbar-links a, .nav-logout {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.85rem;
  border-radius: 8px;
  color: rgba(255,255,255,0.9);
  font-size: 0.9rem;
  transition: all 0.2s;
  white-space: nowrap;
}
.navbar-links a:hover, .nav-logout:hover {
  background: rgba(255,255,255,0.15);
  color: white;
}
.navbar-links a.router-link-exact-active {
  background: rgba(255,255,255,0.2);
  color: white;
  font-weight: 600;
}
.nav-login-btn {
  background: rgba(255,255,255,0.15) !important;
  border: 1px solid rgba(255,255,255,0.3);
}
.nav-logout {
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
}
.nav-divider {
  width: 1px;
  height: 24px;
  background: rgba(255,255,255,0.3);
  margin: 0 0.25rem;
}

@media (max-width: 768px) {
  .mobile-toggle { display: block; }
  .navbar-links {
    display: none;
    flex-direction: column;
    position: absolute;
    top: 60px;
    left: 0;
    right: 0;
    background: var(--eco-green-dark);
    padding: 0.5rem;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  }
  .navbar-links.open { display: flex; }
  .navbar-links a, .nav-logout {
    width: 100%;
    padding: 0.75rem 1rem;
  }
  .nav-divider {
    width: 100%;
    height: 1px;
    margin: 0.25rem 0;
  }
}
</style>
