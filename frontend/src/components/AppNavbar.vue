<template>
  <header class="cabecalho-global">
    <nav class="navbar" aria-label="Navegação principal">
      <RouterLink class="logo" :to="{ name: 'home' }">Vitrine</RouterLink>
      <div v-if="!emPainel" class="search-container">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <line x1="16.65" y1="16.65" x2="21" y2="21" /></svg
        ><input v-model.trim="catalogo.busca" type="search" placeholder="Buscar roupas..." aria-label="Buscar produtos" />
      </div>
      <div v-else class="contexto-painel">
        <span>/</span><strong>{{ contextoAtual }}</strong>
      </div>
      <div class="actions">
        <button
          v-if="sessao.papel === 'VENDEDOR' && !emPainel"
          class="announce-button"
          @click="router.push({ name: 'vendedor-pedidos' })"
        >
          Área do vendedor
        </button>
        <button
          v-if="sessao.papel === 'ADMINISTRADOR' && !emPainel"
          class="announce-button"
          @click="router.push({ name: 'admin-dashboard' })"
        >
          Painel administrativo
        </button>
        <button
          v-if="sessao.papel === 'CLIENTE'"
          class="cart-button"
          type="button"
          aria-label="Abrir carrinho"
          @click="emit('abrir-carrinho')"
        >
          <svg viewBox="0 0 24 24">
            <circle cx="9" cy="20" r="1" />
            <circle cx="19" cy="20" r="1" />
            <path d="M3 4h2l2.5 11h11l2-7H6" /></svg
          ><span v-if="quantidadeCarrinho" class="cart-count">{{
            quantidadeCarrinho
          }}</span>
        </button>
        <div ref="menuRef" class="menu-usuario">
          <button
            class="profile-button"
            type="button"
            :aria-expanded="menuAberto"
            aria-haspopup="menu"
            @click="menuAberto = !menuAberto"
          >
            <span v-if="sessao.autenticado" class="iniciais">{{
              sessao.iniciais
            }}</span
            ><svg v-else viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="3" />
              <path d="M5 21c0-3.5 3-6 7-6s7 2.5 7 6" /></svg
            ><span class="texto-perfil">{{
              sessao.autenticado ? primeiroNome : "Entrar"
            }}</span
            ><b>⌄</b>
          </button>
          <Transition name="menu"
            ><section v-if="menuAberto" class="dropdown" role="menu">
              <header v-if="sessao.autenticado">
                <strong>{{ sessao.nome }}</strong
                ><span>{{ rotuloPapel }}</span
                ><small>{{ sessao.email }}</small>
              </header>
              <template v-if="sessao.papel === 'CLIENTE'"
                ><RouterLink :to="{ name: 'perfil' }">Meu perfil</RouterLink
                ><RouterLink :to="{ name: 'meus-pedidos' }"
                  >Meus pedidos</RouterLink
                ><button @click="abrirCarrinho">Meu carrinho</button></template
              >
              <template v-else-if="sessao.papel === 'VENDEDOR'"
                ><RouterLink :to="{ name: 'vendedor-pedidos' }"
                  >Área do vendedor</RouterLink
                ><RouterLink :to="{ name: 'vendedor-produtos' }"
                  >Meus produtos</RouterLink
                ><RouterLink :to="{ name: 'vendedor-estoque' }"
                  >Estoque</RouterLink
                ><RouterLink :to="{ name: 'perfil' }"
                  >Meu perfil</RouterLink
                ></template
              >
              <template v-else-if="sessao.papel === 'ADMINISTRADOR'"
                ><RouterLink :to="{ name: 'admin-dashboard' }"
                  >Painel administrativo</RouterLink
                ><RouterLink :to="{ name: 'admin-usuarios' }"
                  >Usuários</RouterLink
                ><RouterLink :to="{ name: 'admin-produtos' }"
                  >Produtos</RouterLink
                ><RouterLink :to="{ name: 'admin-categorias' }"
                  >Categorias</RouterLink
                ><RouterLink :to="{ name: 'admin-estoque' }">Estoque</RouterLink
                ><RouterLink :to="{ name: 'admin-pedidos' }">Pedidos</RouterLink
                ><RouterLink :to="{ name: 'perfil' }"
                  >Meu perfil</RouterLink
                ></template
              >
              <template v-else
                ><RouterLink :to="{ name: 'login' }">Entrar na conta</RouterLink
                ><RouterLink :to="{ name: 'cadastro' }"
                  >Criar conta</RouterLink
                ></template
              >
              <button v-if="sessao.autenticado" class="sair" @click="sair">
                Sair da conta
              </button>
            </section></Transition
          >
        </div>
      </div>
    </nav>
  </header>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSessionStore } from "@/stores/session";
import { useCatalogStore } from "@/stores/catalog";
defineProps<{ quantidadeCarrinho: number }>();
const sessao = useSessionStore();
const catalogo = useCatalogStore();
const emit = defineEmits(["abrir-carrinho"]),
  route = useRoute(),
  router = useRouter(),
  menuAberto = ref(false),
  menuRef = ref<HTMLElement | null>(null);
const emPainel = computed(
    () => route.path.startsWith("/admin") || route.path.startsWith("/vendedor")
  ),
  contextoAtual = computed(() =>
    route.path.startsWith("/admin")
      ? "Administração"
      : route.path.startsWith("/vendedor")
      ? "Área do vendedor"
      : "Loja"
  ),
  primeiroNome = computed(() => sessao.nome.split(" ")[0]),
  rotuloPapel = computed(
    () =>
      ({
        CLIENTE: "Cliente",
        VENDEDOR: "Vendedor",
        ADMINISTRADOR: "Administrador",
        VISITANTE: "Visitante",
      }[sessao.papel])
  );
watch(
  () => route.fullPath,
  () => (menuAberto.value = false)
);
function abrirCarrinho(): void {
  emit("abrir-carrinho");
  menuAberto.value = false;
}
async function sair(): Promise<void> {
  await sessao.sair();
  menuAberto.value = false;
  router.push({ name: "home" });
}
function cliqueExterno(e: MouseEvent): void {
  if (menuAberto.value && !menuRef.value?.contains(e.target as Node))
    menuAberto.value = false;
}
function teclado(e: KeyboardEvent): void {
  if (e.key === "Escape") menuAberto.value = false;
}
onMounted(() => {
  document.addEventListener("click", cliqueExterno);
  document.addEventListener("keydown", teclado);
});
onBeforeUnmount(() => {
  document.removeEventListener("click", cliqueExterno);
  document.removeEventListener("keydown", teclado);
});
</script>
<style scoped>
* {
  box-sizing: border-box;
}
.cabecalho-global {
  position: sticky;
  z-index: 60;
  top: 0;
  width: 100%;
  border-bottom: 1px solid #e5e7eb;
  background: #fff;
}
.navbar {
  display: flex;
  width: min(100% - 40px, 1280px);
  height: 64px;
  margin: auto;
  align-items: center;
  gap: 28px;
  font-family: Inter, Arial, sans-serif;
}
.logo {
  color: #212b3a;
  font-size: 24px;
  font-weight: 800;
  text-decoration: none;
}
.search-container {
  display: flex;
  width: 100%;
  max-width: 440px;
  height: 40px;
  align-items: center;
  padding: 0 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #f9fafb;
}
.search-container svg {
  width: 19px;
  margin-right: 8px;
  fill: none;
  stroke: #4b5563;
  stroke-width: 2;
}
.search-container input {
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font: inherit;
}
.contexto-painel {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #94a3b8;
  font-size: 13px;
}
.contexto-painel strong {
  color: #374151;
}
.actions {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  margin-left: auto;
}
.announce-button {
  height: 38px;
  padding: 0 16px;
  border: 0;
  border-radius: 8px;
  background: #374151;
  color: #fff;
  cursor: pointer;
  font-weight: 700;
}
.cart-button {
  position: relative;
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #374151;
}
.cart-button:hover {
  background: #eff4ff;
}
.cart-button svg {
  width: 23px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
}
.cart-count {
  position: absolute;
  top: -3px;
  right: -4px;
  display: grid;
  min-width: 19px;
  height: 19px;
  place-items: center;
  border: 2px solid #fff;
  border-radius: 999px;
  background: #212b3a;
  color: #fff;
  font-size: 9px;
}
.menu-usuario {
  position: relative;
}
.profile-button {
  display: flex;
  height: 40px;
  align-items: center;
  gap: 7px;
  padding: 3px 8px 3px 4px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: #fff;
  color: #374151;
  cursor: pointer;
}
.profile-button:hover,
.profile-button[aria-expanded="true"] {
  border-color: #d1d5db;
  background: #f8fafc;
}
.profile-button svg,
.iniciais {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border-radius: 50%;
  background: #eff4ff;
  fill: none;
  stroke: #374151;
  stroke-width: 1.8;
  font-size: 10px;
  font-weight: 900;
}
.texto-perfil {
  font-size: 12px;
  font-weight: 700;
}
.profile-button b {
  color: #94a3b8;
}
.dropdown {
  position: absolute;
  top: 48px;
  right: 0;
  width: 235px;
  padding: 7px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 14px 35px rgba(18, 28, 42, 0.16);
  text-align: left;
}
.dropdown header {
  display: flex;
  flex-direction: column;
  padding: 9px 10px 11px;
  border-bottom: 1px solid #e5e7eb;
}
.dropdown header strong {
  font-size: 12px;
}
.dropdown header span {
  margin: 2px 0;
  color: #3d4757;
  font-size: 10px;
  font-weight: 700;
}
.dropdown header small {
  overflow: hidden;
  color: #64748b;
  font-size: 9px;
  text-overflow: ellipsis;
}
.dropdown a,
.dropdown > button {
  display: block;
  width: 100%;
  padding: 9px 10px;
  border: 0;
  border-radius: 6px;
  background: #fff;
  color: #374151;
  cursor: pointer;
  font-size: 11px;
  font-weight: 700;
  text-align: left;
  text-decoration: none;
}
.dropdown a:hover,
.dropdown > button:hover {
  background: #eff4ff;
}
.dropdown .sair {
  margin-top: 5px;
  border-top: 1px solid #e5e7eb;
  border-radius: 0;
  color: #ba1a1a;
}
.menu-enter-active,
.menu-leave-active {
  transition: 0.15s;
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
@media (max-width: 700px) {
  .search-container {
    display: none;
  }
  .texto-perfil {
    display: none;
  }
  .announce-button {
    display: none;
  }
}
</style>
