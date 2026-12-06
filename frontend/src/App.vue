<template>
  <AppNavbar
    v-if="!usaLayoutAutenticacao"
    :quantidade-carrinho="quantidadeCarrinho"
    @abrir-carrinho="carrinhoAberto = true"
  />
  <RouterView class="conteudo-principal" />
  <FooterBar v-if="!usaLayoutAutenticacao && !usaLayoutPainel" />
  <CarrinhoLateral
    v-if="!usaLayoutAutenticacao && !usaLayoutPainel"
    :aberto="carrinhoAberto"
    @fechar="carrinhoAberto = false"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import AppNavbar from "./components/AppNavbar.vue";
import FooterBar from "./components/FooterBar.vue";
import CarrinhoLateral from "./components/CarrinhoLateral.vue";
import { useCartStore } from "./stores/cart";
import { useSessionStore } from "./stores/session";
import { carregarAnuncios } from "./data/anuncios";
import { carregarPedidos } from "./data/pedidos";
import { carregarCategorias, carregarUsuarios } from "./data/admin";
import { carregarPedidosVendedor, carregarProdutosVendedor } from "./data/vendedor";

const route = useRoute();
const cartStore = useCartStore();
const sessionStore = useSessionStore();
const carrinhoAberto = ref(false);
const quantidadeCarrinho = computed(() => cartStore.totalItens);
const usaLayoutAutenticacao = computed(() => route.meta.layout === "auth");
const usaLayoutPainel = computed(
  () => route.path.startsWith("/admin") || route.path.startsWith("/vendedor")
);

watch(
  () => route.fullPath,
  () => {
    carrinhoAberto.value = false;
  }
);

async function carregarDadosDoPapel(): Promise<void> {
  try {
    if (sessionStore.papel === "CLIENTE") await Promise.all([cartStore.carregar(), carregarPedidos()]);
    else if (sessionStore.papel === "VENDEDOR") { cartStore.limparLocal(); await Promise.all([carregarProdutosVendedor(), carregarPedidosVendedor()]); }
    else if (sessionStore.papel === "ADMINISTRADOR") { cartStore.limparLocal(); await Promise.all([carregarUsuarios(), carregarCategorias(), carregarProdutosVendedor(true), carregarPedidosVendedor()]); }
    else cartStore.limparLocal();
  } catch (erro) { console.error("Falha ao carregar dados da sessão", erro); }
}

watch(() => sessionStore.papel, () => { void carregarDadosDoPapel(); }, { immediate: true });
onMounted(() => { void carregarAnuncios().catch(erro => console.error("Falha ao carregar catálogo", erro)); });
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.conteudo-principal {
  flex: 1;
  width: 100%;
}

body {
  margin: 0;
  background-color: #f8fafc;
}

#app > .footer {
  margin-top: auto;
}
</style>
