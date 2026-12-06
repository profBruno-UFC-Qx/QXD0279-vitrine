import { defineStore } from 'pinia'
import { api } from '@/services/api'
import type { CarrinhoApi, ItemCarrinho, ItemCarrinhoApi, RespostaApi } from '@/types'

export type { ItemCarrinho } from '@/types'

function mapearItem(item: ItemCarrinhoApi): ItemCarrinho {
  return { id: item.id, produtoId: item.productId, nome: item.product.name, categoria: item.product.category?.name ?? 'Sem categoria', tamanho: item.product.size, cor: item.product.color, preco: item.product.price, quantidade: item.quantity, estoque: item.product.stock, disponivel: item.product.status === 'ATIVO' && item.product.stock >= item.quantity, tema: (item.productId % 8) + 1 }
}

export const useCartStore = defineStore('cart', {
  state: () => ({ itens: [] as ItemCarrinho[], carregando: false, erro: '' }),
  getters: {
    totalItens: estado => estado.itens.reduce((total, item) => total + item.quantidade, 0),
    subtotal: estado => estado.itens.filter(item => item.disponivel).reduce((total, item) => total + item.preco * item.quantidade, 0),
    temIndisponivel: estado => estado.itens.some(item => !item.disponivel),
    desconto(): number { return this.subtotal >= 500 ? 20 : 0 },
    total(): number { return Math.max(0, this.subtotal - this.desconto) }
  },
  actions: {
    async carregar(): Promise<void> {
      this.carregando = true; this.erro = ''
      try { const resposta = await api.get<RespostaApi<CarrinhoApi>>('/cart'); this.itens = resposta.data.items.map(mapearItem) }
      catch (erro) { this.erro = erro instanceof Error ? erro.message : 'Não foi possível carregar o carrinho.'; throw erro }
      finally { this.carregando = false }
    },
    async adicionar(produtoId: number, quantidade = 1): Promise<void> { await api.post('/cart/items', { productId: produtoId, quantity: quantidade }); await this.carregar() },
    async alterarQuantidade(id: number, alteracao: number): Promise<void> { const item = this.itens.find(produto => produto.id === id); if (!item || !item.disponivel) return; const quantidade = Math.min(item.estoque, Math.max(1, item.quantidade + alteracao)); if (quantidade === item.quantidade) return; await api.patch(`/cart/items/${id}`, { quantity: quantidade }); await this.carregar() },
    async removerItem(id: number): Promise<{ item: ItemCarrinho; indice: number } | null> { const indice = this.itens.findIndex(item => item.id === id); if (indice < 0) return null; const removido = { item: { ...this.itens[indice] }, indice }; await api.delete(`/cart/items/${id}`); this.itens.splice(indice, 1); return removido },
    async restaurarItem(item: ItemCarrinho): Promise<void> { await this.adicionar(item.produtoId, item.quantidade) },
    async limpar(): Promise<void> { await api.delete('/cart/items'); this.itens = [] },
    limparLocal(): void { this.itens = []; this.erro = '' }
  }
})
