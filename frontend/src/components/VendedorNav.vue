<template>
  <section class="barra-vendedor">
    <div class="identidade"><span>RV</span><div><strong>Área do vendedor</strong><small>Rodrigo Vintage</small></div></div>
    <nav aria-label="Navegação do vendedor">
      <RouterLink :to="{ name: 'vendedor-pedidos' }">Pedidos <b>{{ pedidosPendentes }}</b></RouterLink>
      <RouterLink :to="{ name: 'vendedor-produtos' }">Meus produtos</RouterLink>
      <RouterLink :to="{ name: 'vendedor-estoque' }">Estoque <b v-if="estoqueBaixo">{{ estoqueBaixo }}</b></RouterLink>
      <RouterLink :to="{ name: 'perfil', query: { papel: 'vendedor' } }">Meu perfil</RouterLink>
    </nav>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { pedidosVendedor, produtosVendedor } from '@/data/vendedor'

const pedidosPendentes = computed(() => pedidosVendedor.filter(pedido => ['NOVO', 'PAGO', 'EM_PREPARACAO'].includes(pedido.status)).length)
const estoqueBaixo = computed(() => produtosVendedor.filter(produto => produto.estoque <= produto.estoqueMinimo).length)
</script>

<style scoped>
*{box-sizing:border-box}.barra-vendedor{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-bottom:28px;padding:14px 18px;border:1px solid #c5c6cc;border-radius:12px;background:#fff;box-shadow:0 2px 8px rgba(18,28,42,.04)}.identidade{display:flex;align-items:center;gap:10px}.identidade>span{display:grid;width:38px;height:38px;place-items:center;border-radius:50%;background:#212b3a;color:#fff;font-size:12px;font-weight:800}.identidade div{display:flex;flex-direction:column}.identidade small{margin-top:2px;color:#585f6c}.barra-vendedor nav{display:flex;align-items:center;gap:5px}.barra-vendedor a{display:flex;align-items:center;gap:7px;padding:9px 12px;border-radius:8px;color:#585f6c;font-size:13px;font-weight:700;text-decoration:none}.barra-vendedor a:hover,.barra-vendedor a.router-link-active{background:#eff4ff;color:#212b3a}.barra-vendedor b{display:grid;min-width:19px;height:19px;padding:0 5px;place-items:center;border-radius:999px;background:#212b3a;color:#fff;font-size:10px}@media(max-width:800px){.barra-vendedor{align-items:flex-start;flex-direction:column}.barra-vendedor nav{width:100%;overflow-x:auto}.barra-vendedor a{white-space:nowrap}}
</style>
