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
  },
  {
    path: '/vendedor/pedidos',
    name: 'vendedor-pedidos',
    component: () => import('../views/VendedorPedidosView.vue')
  },
  {
    path: '/vendedor/pedidos/:id',
    name: 'vendedor-pedido-detalhes',
    component: () => import('../views/VendedorPedidoDetalhesView.vue')
  },
  {
    path: '/vendedor/produtos',
    name: 'vendedor-produtos',
    component: () => import('../views/VendedorProdutosView.vue')
  },
  {
    path: '/vendedor/estoque',
    name: 'vendedor-estoque',
    component: () => import('../views/VendedorEstoqueView.vue')
  },
  {
    path: '/admin',
    name: 'admin-dashboard',
    component: () => import('../views/AdminDashboardView.vue')
  },
  {
    path: '/admin/usuarios',
    name: 'admin-usuarios',
    component: () => import('../views/AdminUsuariosView.vue')
  },
  {
    path: '/admin/produtos',
    name: 'admin-produtos',
    component: () => import('../views/AdminProdutosView.vue')
  },
  {
    path: '/admin/categorias',
    name: 'admin-categorias',
    component: () => import('../views/AdminCategoriasView.vue')
  },
  {
    path: '/admin/estoque',
    name: 'admin-estoque',
    component: () => import('../views/AdminEstoqueView.vue')
  },
  {
    path: '/admin/pedidos',
    name: 'admin-pedidos',
    component: () => import('../views/AdminPedidosView.vue')
  },
  {
    path: '/admin/pedidos/:id',
    name: 'admin-pedido-detalhes',
    component: () => import('../views/AdminPedidoDetalhesView.vue')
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
