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

    <p class="resumo-resultados">{{ paginacaoAnuncios.total }} {{ paginacaoAnuncios.total === 1 ? 'produto encontrado' : 'produtos encontrados' }}</p>

    <p v-if="carregando" class="estado-lista" role="status">Carregando produtos...</p>
    <div v-else class="anuncios">
      <AnuncioModal 
        v-for="anuncio in anunciosFiltrados" 
        :key="anuncio.id" 
        :anuncio="anuncio" 
      />
    </div>
    <section v-if="erroCarregamento && !carregando" class="sem-resultados erro-lista">
      <h2>Não foi possível carregar os produtos</h2>
      <p>{{ erroCarregamento }}</p>
      <button type="button" @click="carregarPagina">Tentar novamente</button>
    </section>
    <section v-else-if="!carregando && !anunciosFiltrados.length" class="sem-resultados">
      <h2>Nenhum produto encontrado</h2>
      <p>Tente mudar a busca ou remover algum filtro.</p>
      <button type="button" @click="catalogo.limparFiltros()">Limpar busca e filtros</button>
    </section>
    <nav v-if="!carregando && !erroCarregamento && paginacaoAnuncios.totalPaginas > 1" class="paginacao" aria-label="Paginação dos produtos">
      <button type="button" :disabled="paginaAtual <= 1" @click="irParaPagina(paginaAtual - 1)">
        ← Página anterior
      </button>
      <span>Página <strong>{{ paginaAtual }}</strong> de {{ paginacaoAnuncios.totalPaginas }}</span>
      <button class="proxima" type="button" :disabled="paginaAtual >= paginacaoAnuncios.totalPaginas" @click="irParaPagina(paginaAtual + 1)">
        Próxima página →
      </button>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AnuncioModal from './AnuncioModal.vue'
import { anuncios, carregarAnuncios, paginacaoAnuncios } from '@/data/anuncios'
import { categoriasAdmin, carregarCategorias } from '@/data/admin'
import { useCatalogStore } from '@/stores/catalog'
import { ApiError } from '@/services/api'

const catalogo = useCatalogStore()
const paginaAtual = ref(1)
const carregando = ref(false)
const erroCarregamento = ref('')
const tamanhosConhecidos = ref<string[]>([])
let temporizadorBusca: number | undefined
let ultimaRequisicao = 0

const categorias = computed(() => categoriasAdmin.filter(categoria => categoria.ativa).map(categoria => categoria.nome).sort((a, b) => a.localeCompare(b, 'pt-BR')))
const tamanhos = computed(() => tamanhosConhecidos.value)
const temFiltroAtivo = computed(() => Boolean(catalogo.busca || catalogo.categoria || catalogo.tamanho || catalogo.ordemPreco || catalogo.ordenarPor))
const anunciosFiltrados = computed(() => anuncios)

function ordenacao(): { ordenar: 'price' | 'createdAt' | 'stock'; ordem: 'ASC' | 'DESC' } {
  if (catalogo.ordemPreco === 'menor') return { ordenar: 'price', ordem: 'ASC' }
  if (catalogo.ordemPreco === 'maior') return { ordenar: 'price', ordem: 'DESC' }
  if (catalogo.ordenarPor === 'relevancia') return { ordenar: 'stock', ordem: 'DESC' }
  return { ordenar: 'createdAt', ordem: 'DESC' }
}

async function carregarPagina(): Promise<void> {
  const requisicao = ++ultimaRequisicao
  carregando.value = true
  erroCarregamento.value = ''
  const categoriaId = categoriasAdmin.find(categoria => categoria.nome === catalogo.categoria)?.id
  try {
    await carregarAnuncios({
      pagina: paginaAtual.value,
      limite: 8,
      busca: catalogo.busca || undefined,
      categoriaId,
      tamanho: catalogo.tamanho || undefined,
      ...ordenacao()
    })
    if (requisicao !== ultimaRequisicao) return
    paginaAtual.value = paginacaoAnuncios.pagina
    tamanhosConhecidos.value = [...new Set([...tamanhosConhecidos.value, ...anuncios.map(anuncio => anuncio.tamanho), catalogo.tamanho].filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }))
  } catch (erro) {
    if (requisicao !== ultimaRequisicao) return
    erroCarregamento.value = erro instanceof ApiError ? erro.message : 'Tente novamente em alguns instantes.'
  } finally {
    if (requisicao === ultimaRequisicao) carregando.value = false
  }
}

function irParaPagina(pagina: number): void {
  if (pagina < 1 || pagina > paginacaoAnuncios.totalPaginas || pagina === paginaAtual.value) return
  paginaAtual.value = pagina
  void carregarPagina()
  document.querySelector('.header-anuncios')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

watch(
  () => [catalogo.busca, catalogo.categoria, catalogo.tamanho, catalogo.ordemPreco, catalogo.ordenarPor],
  () => {
    paginaAtual.value = 1
    window.clearTimeout(temporizadorBusca)
    temporizadorBusca = window.setTimeout(() => void carregarPagina(), 300)
  }
)

onMounted(async () => {
  await carregarCategorias().catch(() => undefined)
  await carregarPagina()
})

onBeforeUnmount(() => window.clearTimeout(temporizadorBusca))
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

.estado-lista {
  min-height: 360px;
  display: grid;
  place-items: center;
  color: #64748b;
  font-weight: 700;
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

.erro-lista h2 {
  color: #991b1b;
}

.paginacao {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  margin: 32px 0 12px;
}

.paginacao span {
  color: #64748b;
  font-size: 14px;
}

.paginacao button {
  min-width: 150px;
  padding: 10px 16px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #fff;
  color: #212b3a;
  cursor: pointer;
  font-weight: 700;
}

.paginacao button.proxima {
  border-color: #212b3a;
  background: #212b3a;
  color: #fff;
}

.paginacao button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

@media (max-width: 680px) {
  .paginacao {
    align-items: stretch;
    flex-direction: column;
    text-align: center;
  }
}
</style>
