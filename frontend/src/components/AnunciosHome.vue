<template>
  <div class="mainDiv">
    <div class="header-anuncios">
      <h1 class="titulo">Anúncios Recentes</h1>
      
      <div class="filtros">
        <select class="select-filtro" v-model="catalogo.categoria" aria-label="Filtrar por categoria">
          <option value="">Todas as categorias</option>
          <option v-for="categoria in categorias" :key="categoria" :value="categoria">{{ categoria }}</option>
        </select>

        <select class="select-filtro" v-model="catalogo.tamanho" aria-label="Filtrar por tamanho">
          <option value="">Todos os tamanhos</option>
          <option v-for="tamanho in tamanhos" :key="tamanho" :value="tamanho">{{ tamanho }}</option>
        </select>

        <select class="select-filtro" v-model="catalogo.ordemPreco" aria-label="Ordenar por preço">
          <option value="">Qualquer preço</option>
          <option value="menor">Menor Preço</option>
          <option value="maior">Maior Preço</option>
        </select>

        <select class="select-filtro" v-model="catalogo.ordenarPor" aria-label="Ordenar produtos">
          <option value="">Ordenação padrão</option>
          <option value="mais-recentes">Mais recentes</option>
          <option value="relevancia">Relevância</option>
        </select>

        <button v-if="temFiltroAtivo" class="limpar-filtros" type="button" @click="catalogo.limparFiltros()">Limpar filtros</button>
      </div>
    </div>

    <p class="resumo-resultados">{{ anunciosFiltrados.length }} {{ anunciosFiltrados.length === 1 ? 'produto encontrado' : 'produtos encontrados' }}</p>

    <div class="anuncios">
      <AnuncioModal 
        v-for="anuncio in anunciosFiltrados" 
        :key="anuncio.id" 
        :anuncio="anuncio" 
      />
    </div>
    <section v-if="!anunciosFiltrados.length" class="sem-resultados">
      <h2>Nenhum produto encontrado</h2>
      <p>Tente mudar a busca ou remover algum filtro.</p>
      <button type="button" @click="catalogo.limparFiltros()">Limpar busca e filtros</button>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AnuncioModal from './AnuncioModal.vue'
import { anuncios } from '@/data/anuncios'
import { useCatalogStore } from '@/stores/catalog'

const catalogo = useCatalogStore()

function normalizar(valor: string): string {
  return valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim()
}

const categorias = computed(() => [...new Set(anuncios.map(anuncio => anuncio.categoria))].sort((a, b) => a.localeCompare(b, 'pt-BR')))
const tamanhos = computed(() => [...new Set(anuncios.map(anuncio => anuncio.tamanho))].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true })))
const temFiltroAtivo = computed(() => Boolean(catalogo.busca || catalogo.categoria || catalogo.tamanho || catalogo.ordemPreco || catalogo.ordenarPor))

const anunciosFiltrados = computed(() => {
  const busca = normalizar(catalogo.busca)
  const resultado = anuncios.filter(anuncio => {
    const textoPesquisavel = normalizar([anuncio.nomeDoItem, anuncio.descricao, anuncio.categoria, anuncio.tamanho, anuncio.cor, anuncio.condicao].join(' '))
    return (!busca || textoPesquisavel.includes(busca))
      && (!catalogo.categoria || anuncio.categoria === catalogo.categoria)
      && (!catalogo.tamanho || anuncio.tamanho === catalogo.tamanho)
  })

  return [...resultado].sort((a, b) => {
    if (catalogo.ordemPreco === 'menor') return a.preco - b.preco
    if (catalogo.ordemPreco === 'maior') return b.preco - a.preco
    if (catalogo.ordenarPor === 'mais-recentes') return b.id - a.id
    if (catalogo.ordenarPor === 'relevancia') return b.estoque - a.estoque || b.id - a.id
    return 0
  })
})
</script>

<style scoped>
.mainDiv {
  display: flex;
  flex-direction: column;
  min-height: 800px;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background-color: #f8fafc;
}

.header-anuncios {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  margin-bottom: 20px;
}

.titulo {
  font-size: 28px;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
}

.filtros {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.select-filtro {
  padding: 8px 16px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background-color: #ffffff;
  color: #334155;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  outline: none;
  transition: border-color 0.2s;
}

.select-filtro:focus {
  border-color: #2563eb;
}

.limpar-filtros {
  padding: 8px 14px;
  border: 1px solid #94a3b8;
  border-radius: 8px;
  background: transparent;
  color: #334155;
  cursor: pointer;
  font-weight: 700;
}

.resumo-resultados {
  margin: -12px 0 16px;
  color: #64748b;
  font-size: 14px;
}

.anuncios {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 10px;
}

.sem-resultados {
  margin: 48px auto;
  text-align: center;
  color: #475569;
}

.sem-resultados h2 {
  margin-bottom: 8px;
  color: #0f172a;
}

.sem-resultados button {
  margin-top: 12px;
  padding: 10px 16px;
  border: 0;
  border-radius: 8px;
  background: #212b3a;
  color: #fff;
  cursor: pointer;
  font-weight: 700;
}
</style>
