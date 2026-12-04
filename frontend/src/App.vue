<template>
  <AppNavbar v-if="!usaLayoutAutenticacao" />
  <RouterView class="conteudo-principal" />
  <FooterBar v-if="!usaLayoutAutenticacao" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppNavbar from './components/AppNavbar.vue'
import FooterBar from './components/FooterBar.vue'

const route = useRoute()
const usaLayoutAutenticacao = computed(() => route.meta.layout === 'auth')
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
