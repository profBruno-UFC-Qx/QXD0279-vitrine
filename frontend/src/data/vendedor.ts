import { reactive } from 'vue'
import { api } from '@/services/api'
import type { PedidoApi, ProdutoApi, RespostaApi, RespostaPaginada, StatusPedidoApi, StatusProdutoApi } from '@/types'

export type StatusPedidoVendedor = StatusPedidoApi
export type StatusProduto = StatusProdutoApi
export interface ItemVenda { id: number; produtoId: number; nome: string; tamanho: string; cor: string; quantidade: number; preco: number; tema: number }
export interface PedidoVendedor { id: string; data: string; cliente: string; email: string; status: StatusPedidoVendedor; pagamento: string; frete: number; desconto: number; endereco: string; rastreio?: string; itens: ItemVenda[] }
export interface ProdutoVendedor { id: number; categoriaId: number; vendedorId: number; nome: string; descricao: string; categoria: string; tamanho: string; cor: string; condicao: string; composicao: string; preco: number; estoque: number; estoqueMinimo: number; vendas: number; faturamento: number; status: StatusProduto; tema: number }

export const rotulosStatusVenda: Record<StatusPedidoVendedor, string> = { NOVO: 'Novo pedido', PAGO: 'Pagamento aprovado', EM_PREPARACAO: 'Em preparação', ENVIADO: 'Enviado', ENTREGUE: 'Entregue', CANCELADO: 'Cancelado' }
export const produtosVendedor = reactive<ProdutoVendedor[]>([])
export const pedidosVendedor = reactive<PedidoVendedor[]>([])

export function mapearProduto(p: ProdutoApi): ProdutoVendedor { return { id: p.id, categoriaId: p.categoryId, vendedorId: p.sellerId, nome: p.name, descricao: p.description, categoria: p.category?.name ?? 'Sem categoria', tamanho: p.size, cor: p.color, condicao: p.condition, composicao: p.composition, preco: p.price, estoque: p.stock, estoqueMinimo: p.minimumStock, vendas: 0, faturamento: 0, status: p.status, tema: (p.id % 8) + 1 } }
export function mapearPedidoVenda(p: PedidoApi): PedidoVendedor { return { id: String(p.id), data: p.createdAt, cliente: p.customer.name, email: p.customer.email, status: p.status, pagamento: p.paymentMethod, frete: p.shipping, desconto: p.discount, endereco: p.address, rastreio: p.trackingCode ?? undefined, itens: p.items.map(item => ({ id: item.id, produtoId: item.productId, nome: item.product.name, tamanho: item.product.size, cor: item.product.color, quantidade: item.quantity, preco: item.unitPrice, tema: (item.productId % 8) + 1 })) } }

function sincronizarMetricasProdutos(): void {
  const pedidosValidos = pedidosVendedor.filter(pedido => pedido.status !== 'CANCELADO')
  produtosVendedor.forEach(produto => {
    const itensVendidos = pedidosValidos.flatMap(pedido => pedido.itens).filter(item => item.produtoId === produto.id)
    produto.vendas = itensVendidos.reduce((total, item) => total + item.quantidade, 0)
    produto.faturamento = itensVendidos.reduce((total, item) => total + item.preco * item.quantidade, 0)
  })
}

export async function carregarProdutosVendedor(administrador = false): Promise<void> { const caminho = administrador ? '/products/manage?page=1&limit=50' : '/products/mine?page=1&limit=50'; const resposta = await api.get<RespostaPaginada<ProdutoApi>>(caminho); produtosVendedor.splice(0, produtosVendedor.length, ...resposta.data.map(mapearProduto)); sincronizarMetricasProdutos() }
export async function carregarPedidosVendedor(): Promise<void> { const resposta = await api.get<RespostaPaginada<PedidoApi>>('/orders?page=1&limit=50'); pedidosVendedor.splice(0, pedidosVendedor.length, ...resposta.data.map(mapearPedidoVenda)); sincronizarMetricasProdutos() }
export async function buscarPedidoVendedor(id: string): Promise<PedidoVendedor> { const resposta = await api.get<RespostaApi<PedidoApi>>(`/orders/${id}`); const pedido = mapearPedidoVenda(resposta.data); const indice = pedidosVendedor.findIndex(item => item.id === id); if (indice >= 0) pedidosVendedor.splice(indice, 1, pedido); else pedidosVendedor.push(pedido); sincronizarMetricasProdutos(); return pedido }
export async function atualizarStatusPedido(id: string, status: StatusPedidoVendedor, trackingCode?: string): Promise<void> { await api.patch(`/orders/${id}/status`, { status, trackingCode: trackingCode || undefined }); await buscarPedidoVendedor(id) }
export async function atualizarEstoqueProduto(id: number, stock: number, minimumStock: number): Promise<void> { const resposta = await api.patch<RespostaApi<ProdutoApi>>(`/products/${id}/stock`, { stock, minimumStock }); const indice = produtosVendedor.findIndex(item => item.id === id); if (indice >= 0) produtosVendedor.splice(indice, 1, mapearProduto(resposta.data)); sincronizarMetricasProdutos() }

export function subtotalPedido(p: PedidoVendedor): number { return p.itens.reduce((total, item) => total + item.preco * item.quantidade, 0) }
export function totalPedido(p: PedidoVendedor): number { return subtotalPedido(p) + p.frete - p.desconto }
