import {
  createRouter,
  createWebHashHistory,
  type RouteRecordRaw,
} from "vue-router";
import { pinia } from "@/stores";
import { useSessionStore } from "@/stores/session";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "home",
    component: () => import("../views/HomeView.vue"),
  },
  {
    path: "/anuncio/:id",
    name: "detalhes-anuncio",
    component: () => import("../views/DetalhesAnuncioView.vue"),
  },
  {
    path: "/login",
    name: "login",
    component: () => import("../views/LoginView.vue"),
    meta: { layout: "auth" },
  },
  {
    path: "/cadastro",
    name: "cadastro",
    component: () => import("../views/CadastroView.vue"),
    meta: { layout: "auth" },
  },
  {
    path: "/recuperar-senha",
    name: "recuperar-senha",
    component: () => import("../views/RecuperarSenhaView.vue"),
    meta: { layout: "auth" },
  },
  {
    path: "/sobre",
    name: "sobre",
    component: () => import("../views/InstitucionalView.vue"),
    props: { tipo: "sobre" },
  },
  {
    path: "/contato",
    name: "contato",
    component: () => import("../views/InstitucionalView.vue"),
    props: { tipo: "contato" },
  },
  {
    path: "/termos",
    name: "termos",
    component: () => import("../views/InstitucionalView.vue"),
    props: { tipo: "termos" },
  },
  {
    path: "/privacidade",
    name: "privacidade",
    component: () => import("../views/InstitucionalView.vue"),
    props: { tipo: "privacidade" },
  },
  {
    path: "/acesso-negado",
    name: "acesso-negado",
    component: () => import("../views/AcessoNegadoView.vue"),
  },
  {
    path: "/perfil",
    name: "perfil",
    component: () => import("../views/PerfilUsuario.vue"),
    meta: {
      requiresAuth: true,
      papeis: ["CLIENTE", "VENDEDOR", "ADMINISTRADOR"],
    },
  },
  {
    path: "/checkout",
    name: "checkout",
    component: () => import("../views/CheckoutView.vue"),
    meta: { requiresAuth: true, papeis: ["CLIENTE"] },
  },
  {
    path: "/meus-pedidos",
    name: "meus-pedidos",
    component: () => import("../views/MeusPedidosView.vue"),
    meta: { requiresAuth: true, papeis: ["CLIENTE"] },
  },
  {
    path: "/meus-pedidos/:id",
    name: "detalhes-pedido",
    component: () => import("../views/DetalhesPedidoView.vue"),
    meta: { requiresAuth: true, papeis: ["CLIENTE"] },
  },
  {
    path: "/vendedor/pedidos",
    name: "vendedor-pedidos",
    component: () => import("../views/VendedorPedidosView.vue"),
    meta: { requiresAuth: true, papeis: ["VENDEDOR"] },
  },
  {
    path: "/vendedor/pedidos/:id",
    name: "vendedor-pedido-detalhes",
    component: () => import("../views/VendedorPedidoDetalhesView.vue"),
    meta: { requiresAuth: true, papeis: ["VENDEDOR"] },
  },
  {
    path: "/vendedor/produtos",
    name: "vendedor-produtos",
    component: () => import("../views/VendedorProdutosView.vue"),
    meta: { requiresAuth: true, papeis: ["VENDEDOR"] },
  },
  {
    path: "/vendedor/estoque",
    name: "vendedor-estoque",
    component: () => import("../views/VendedorEstoqueView.vue"),
    meta: { requiresAuth: true, papeis: ["VENDEDOR"] },
  },
  {
    path: "/admin",
    name: "admin-dashboard",
    component: () => import("../views/AdminDashboardView.vue"),
    meta: { requiresAuth: true, papeis: ["ADMINISTRADOR"] },
  },
  {
    path: "/admin/usuarios",
    name: "admin-usuarios",
    component: () => import("../views/AdminUsuariosView.vue"),
    meta: { requiresAuth: true, papeis: ["ADMINISTRADOR"] },
  },
  {
    path: "/admin/produtos",
    name: "admin-produtos",
    component: () => import("../views/AdminProdutosView.vue"),
    meta: { requiresAuth: true, papeis: ["ADMINISTRADOR"] },
  },
  {
    path: "/admin/categorias",
    name: "admin-categorias",
    component: () => import("../views/AdminCategoriasView.vue"),
    meta: { requiresAuth: true, papeis: ["ADMINISTRADOR"] },
  },
  {
    path: "/admin/estoque",
    name: "admin-estoque",
    component: () => import("../views/AdminEstoqueView.vue"),
    meta: { requiresAuth: true, papeis: ["ADMINISTRADOR"] },
  },
  {
    path: "/admin/pedidos",
    name: "admin-pedidos",
    component: () => import("../views/AdminPedidosView.vue"),
    meta: { requiresAuth: true, papeis: ["ADMINISTRADOR"] },
  },
  {
    path: "/admin/pedidos/:id",
    name: "admin-pedido-detalhes",
    component: () => import("../views/AdminPedidoDetalhesView.vue"),
    meta: { requiresAuth: true, papeis: ["ADMINISTRADOR"] },
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

router.beforeEach((to) => {
  const sessionStore = useSessionStore(pinia);

  if (sessionStore.autenticado && !sessionStore.validarSessao()) {
    return {
      name: "login",
      query: { motivo: "expirada", redirect: to.fullPath },
    };
  }

  if (to.meta.requiresAuth && !sessionStore.autenticado) {
    return {
      name: "login",
      query: {
        redirect: to.fullPath,
        ...(sessionStore.sessaoExpirada ? { motivo: "expirada" } : {}),
      },
    };
  }

  if (to.meta.papeis && !to.meta.papeis.includes(sessionStore.papel)) {
    return {
      name: "acesso-negado",
      query: { origem: to.fullPath },
    };
  }
});

export default router;
