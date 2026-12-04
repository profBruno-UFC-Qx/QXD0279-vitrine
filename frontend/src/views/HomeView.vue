<template>
  <main>
    <AppHomeHeader />
    <AnunciosHome />
    <BannerDown />
  </main>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import AppHomeHeader from '@/components/AppHomeHeader.vue'
import AnunciosHome from '@/components/AnunciosHome.vue'
import BannerDown from '@/components/BannerDown.vue'

export default defineComponent({
  name: 'HomeView',
  components: {
    AppHomeHeader,
    AnunciosHome,
    BannerDown
  }
})
</script>
