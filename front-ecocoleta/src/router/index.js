import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/pontos',
    name: 'Pontos',
    component: () => import('../views/PontosView.vue')
  },
  {
    path: '/cadastro',
    name: 'Cadastro',
    component: () => import('../views/CadastroView.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue')
  },
  {
    path: '/admin/itens',
    name: 'AdminItens',
    component: () => import('../views/admin/ItensView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/pontos',
    name: 'AdminPontos',
    component: () => import('../views/admin/AdminPontosView.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    const token = localStorage.getItem('ecoleta_token')
    if (!token) {
      next({ name: 'Login', query: { redirect: to.fullPath } })
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
