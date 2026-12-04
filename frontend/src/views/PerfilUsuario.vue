<template>
<AppNavbar />

<FooterBar />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import AppNavbar from '@/components/AppNavbar.vue';
import FooterBar from '@/components/FooterBar.vue';

export default defineComponent({
    components: {
        AppNavbar,
        FooterBar
    }
})


</script>

<style>

</style>
