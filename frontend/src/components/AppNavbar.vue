<template>
  <nav class="navbar">

    <!-- Logo -->
    <div class="logo">
      Vitrine
    </div>

    <!-- Barra de pesquisa -->
    <div class="search-container">
      <svg
        class="search-icon"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <circle cx="11" cy="11" r="7"></circle>
        <line x1="16.65" y1="16.65" x2="21" y2="21"></line>
      </svg>

      <input
        type="text"
        placeholder="Buscar roupas..."
        v-model="search"
      />
    </div>

    <!-- Ações -->
    <div class="actions">

      <button class="announce-button" @click="anunciarRoupa">
        Anunciar roupa
      </button>

      <button
        class="cart-button"
        type="button"
        aria-label="Abrir carrinho de compras"
        @click="emit('abrir-carrinho')"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="9" cy="20" r="1"></circle>
          <circle cx="19" cy="20" r="1"></circle>
          <path d="M3 4h2l2.5 11h11l2-7H6"></path>
        </svg>
        <span v-if="quantidadeCarrinho" class="cart-count">{{ quantidadeCarrinho }}</span>
      </button>

      <RouterLink
        class="profile-button"
        :to="{ name: 'login' }"
        aria-label="Entrar na conta"
      >
        <svg
          class="profile-icon"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
        >
          <circle cx="12" cy="8" r="3"></circle>
          <path d="M5 21c0-3.5 3-6 7-6s7 2.5 7 6"></path>
        </svg>
      </RouterLink>

    </div>

  </nav>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

defineProps<{
  quantidadeCarrinho: number
}>()

const emit = defineEmits(['abrir-carrinho'])
const search = ref('')
const router = useRouter()

function anunciarRoupa(): void {
  router.push({ name: 'vendedor-produtos' })
}

</script>

<style scoped>
* {
  box-sizing: border-box;
}

.navbar {
  width: 100%;
  height: 56px; /* Ajuste aqui a altura desejada (ex: 48px, 56px, etc.) */

  display: flex;
  align-items: center;

  

  background-color: #ffffff;
  border-bottom: 1px solid #e5e7eb;

  font-family: Arial, sans-serif;

  box-sizing: border-box;

  overflow: hidden;
}

/* Logo */

.logo {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;

  width: 200px;
  flex-shrink: 0;
}

/* Pesquisa */

.search-container {
  height: 40px;

  width: 100%;
  max-width: 430px;

  display: flex;
  align-items: center;

  border: 1px solid #d1d5db;
  border-radius: 8px;

  background-color: #f9fafb;



  flex-shrink: 1;
}

.search-icon {
  width: 20px;
  height: 20px;

  margin-right: 8px;

  stroke: #4b5563;
  fill: none;
  stroke-width: 2;

  flex-shrink: 0;
}

.search-container input {
  width: 100%;
  min-width: 0;

  border: none;
  outline: none;

  background: transparent;

  font-size: 16px;
  color: #374151;
}

.search-container input::placeholder {
  color: #9ca3af;
}

/* Ações */

.actions {
  margin-left: auto;

  display: flex;
  align-items: center;

  gap: 24px;

  flex-shrink: 0;
}

/* Botão anunciar */

.announce-button {
  height: 40px;

  padding: 0 24px;

  border: none;
  border-radius: 8px;

  background-color: #374151;
  color: white;

  font-size: 14px;
  font-weight: 600;

  cursor: pointer;

  transition: background-color 0.2s;

  white-space: nowrap;
}

.announce-button:hover {
  background-color: #1f2937;
}

/* Perfil */

.cart-button {
  position: relative;
  display: grid;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #374151;
  cursor: pointer;
}

.cart-button:hover {
  background: #eff4ff;
}

.cart-button svg {
  width: 23px;
  height: 23px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.8;
}

.cart-count {
  position: absolute;
  top: -4px;
  right: -5px;
  display: grid;
  min-width: 19px;
  height: 19px;
  padding: 0 4px;
  place-items: center;
  border: 2px solid #fff;
  border-radius: 999px;
  background: #212b3a;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
}

.profile-button {
  display: grid;
  width: 32px;
  height: 32px;

  padding: 0;

  border: none;
  background: transparent;

  cursor: pointer;

  flex-shrink: 0;
  place-items: center;
}

.profile-icon {
  width: 22px;
  height: 22px;

  stroke: #374151;
  fill: none;
  stroke-width: 1.8;
}
</style>
