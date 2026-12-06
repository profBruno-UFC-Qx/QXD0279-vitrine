import { reactive } from 'vue'
import { api } from '@/services/api'
import type { ProdutoApi, RespostaApi, RespostaPaginada } from '@/types'

export interface Anuncio { id: number; nomeDoItem: string; descricao: string; endereco: string; preco: number; categoria: string; tamanho: string; condicao: string; cor: string; composicao: string; estoque: number; vendedorId: number; vendedorNome: string; vendedorEmail: string; vendedorStatus: 'ATIVO' | 'BLOQUEADO'; vendedorDesde: string }
export const anuncios = reactive<Anuncio[]>([])

export function mapearAnuncio(p: ProdutoApi): Anuncio {
  return { id: p.id, nomeDoItem: p.name, descricao: p.description, endereco: 'Envio nacional pela Vitrine', preco: p.price, categoria: p.category?.name ?? 'Sem categoria', tamanho: p.size, condicao: p.condition, cor: p.color, composicao: p.composition, estoque: p.stock, vendedorId: p.sellerId, vendedorNome: p.seller?.name ?? 'Vendedor Vitrine', vendedorEmail: p.seller?.email ?? '', vendedorStatus: p.seller?.status ?? 'ATIVO', vendedorDesde: p.seller?.createdAt ?? p.createdAt }
}

export async function carregarAnuncios(): Promise<void> {
  const resposta = await api.get<RespostaPaginada<ProdutoApi>>('/products?page=1&limit=50', { autenticado: false })
  anuncios.splice(0, anuncios.length, ...resposta.data.map(mapearAnuncio))
}

export async function buscarAnuncio(id: number): Promise<Anuncio> {
  const local = anuncios.find(item => item.id === id)
  if (local) return local
  const resposta = await api.get<RespostaApi<ProdutoApi>>(`/products/${id}`, { autenticado: false })
  const anuncio = mapearAnuncio(resposta.data)
  anuncios.push(anuncio)
  return anuncio
}
