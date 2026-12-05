import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import DetalhesAnuncioView from '../views/DetalhesAnuncioView.vue'
import LoginView from '../views/LoginView.vue'
import CadastroView from '../views/CadastroView.vue'
import PerfilUsuario from '../views/PerfilUsuario.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/anuncio/:id',
    name: 'detalhes-anuncio',
    component: DetalhesAnuncioView
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { layout: 'auth' }
  },
  {
    path: '/cadastro',
    name: 'cadastro',
    component: CadastroView,
    meta: { layout: 'auth' }
  },
  {
    path: '/perfil',
    name: 'perfil',
    component: PerfilUsuario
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
