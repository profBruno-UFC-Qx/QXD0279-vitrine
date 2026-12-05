import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/anuncio/:id',
    name: 'detalhes-anuncio',
    component: () => import('../views/DetalhesAnuncioView.vue')
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { layout: 'auth' }
  },
  {
    path: '/cadastro',
    name: 'cadastro',
    component: () => import('../views/CadastroView.vue'),
    meta: { layout: 'auth' }
  },
  {
    path: '/perfil',
    name: 'perfil',
    component: () => import('../views/PerfilUsuario.vue')
  },
  {
    path: '/checkout',
    name: 'checkout',
    component: () => import('../views/CheckoutView.vue')
  },
  {
    path: '/meus-pedidos',
    name: 'meus-pedidos',
    component: () => import('../views/MeusPedidosView.vue')
  },
  {
    path: '/meus-pedidos/:id',
    name: 'detalhes-pedido',
    component: () => import('../views/DetalhesPedidoView.vue')
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
