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
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import AppNavbar from "./components/AppNavbar.vue";
import FooterBar from "./components/FooterBar.vue";
import CarrinhoLateral from "./components/CarrinhoLateral.vue";
import { useCartStore } from "./stores/cart";

const route = useRoute();
const cartStore = useCartStore();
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
