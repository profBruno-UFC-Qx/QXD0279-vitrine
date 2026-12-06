import { defineStore } from 'pinia'

export type OrdemPreco = '' | 'menor' | 'maior'
export type OrdemCatalogo = '' | 'mais-recentes' | 'relevancia'

export const useCatalogStore = defineStore('catalog', {
  state: () => ({
    busca: '',
    categoria: '',
    tamanho: '',
    ordemPreco: '' as OrdemPreco,
    ordenarPor: '' as OrdemCatalogo
  }),
  actions: {
    limparFiltros(): void {
      this.busca = ''
      this.categoria = ''
      this.tamanho = ''
      this.ordemPreco = ''
      this.ordenarPor = ''
    }
  }
})
