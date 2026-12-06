import { reactive } from 'vue'
import { api } from '@/services/api'
import type { ProdutoApi, RespostaApi, RespostaPaginada } from '@/types'

export interface Anuncio { id: number; nomeDoItem: string; descricao: string; endereco: string; preco: number; categoria: string; tamanho: string; condicao: string; cor: string; composicao: string; estoque: number; vendedorId: number; vendedorNome: string; vendedorEmail: string; vendedorStatus: 'ATIVO' | 'BLOQUEADO'; vendedorDesde: string }
export const anuncios = reactive<Anuncio[]>([])
export const paginacaoAnuncios = reactive({ pagina: 1, limite: 8, total: 0, totalPaginas: 0 })

export interface FiltrosAnuncios {
  pagina?: number
  limite?: number
  busca?: string
  categoriaId?: number
  tamanho?: string
  ordenar?: 'name' | 'price' | 'createdAt' | 'stock'
  ordem?: 'ASC' | 'DESC'
}

export function mapearAnuncio(p: ProdutoApi): Anuncio {
  return { id: p.id, nomeDoItem: p.name, descricao: p.description, endereco: 'Envio nacional pela Vitrine', preco: p.price, categoria: p.category?.name ?? 'Sem categoria', tamanho: p.size, condicao: p.condition, cor: p.color, composicao: p.composition, estoque: p.stock, vendedorId: p.sellerId, vendedorNome: p.seller?.name ?? 'Vendedor Vitrine', vendedorEmail: p.seller?.email ?? '', vendedorStatus: p.seller?.status ?? 'ATIVO', vendedorDesde: p.seller?.createdAt ?? p.createdAt }
}

export async function carregarAnuncios(filtros: FiltrosAnuncios = {}): Promise<void> {
  const parametros = new URLSearchParams({
    page: String(filtros.pagina ?? 1),
    limit: String(filtros.limite ?? 8),
    sort: filtros.ordenar ?? 'createdAt',
    order: filtros.ordem ?? 'DESC'
  })
  if (filtros.busca) parametros.set('search', filtros.busca)
  if (filtros.categoriaId) parametros.set('categoryId', String(filtros.categoriaId))
  if (filtros.tamanho) parametros.set('size', filtros.tamanho)
  const resposta = await api.get<RespostaPaginada<ProdutoApi>>(`/products?${parametros.toString()}`, { autenticado: false })
  anuncios.splice(0, anuncios.length, ...resposta.data.map(mapearAnuncio))
  Object.assign(paginacaoAnuncios, {
    pagina: resposta.meta.page,
    limite: resposta.meta.limit,
    total: resposta.meta.total,
    totalPaginas: resposta.meta.totalPages
  })
}

export async function buscarAnuncio(id: number): Promise<Anuncio> {
  const local = anuncios.find(item => item.id === id)
  if (local) return local
  const resposta = await api.get<RespostaApi<ProdutoApi>>(`/products/${id}`, { autenticado: false })
  const anuncio = mapearAnuncio(resposta.data)
  anuncios.push(anuncio)
  return anuncio
}
