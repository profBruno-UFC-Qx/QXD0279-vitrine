import { reactive } from 'vue'
import { api } from '@/services/api'
import type { PedidoApi, RespostaApi, RespostaPaginada, StatusPedidoApi } from '@/types'

export type StatusPedido = 'AGUARDANDO_PAGAMENTO' | 'PROCESSANDO' | 'ENVIADO' | 'ENTREGUE' | 'CANCELADO'
export interface ItemPedido { id: number; nome: string; categoria: string; tamanho: string; cor: string; quantidade: number; precoUnitario: number; tema: number }
export interface Pedido { id: string; data: string; status: StatusPedido; formaPagamento: string; subtotal: number; frete: number; desconto: number; total: number; endereco: string; cliente: string; previsaoEntrega?: string; transportadora?: string; codigoRastreamento?: string; dataCancelamento?: string; motivoCancelamento?: string; itens: ItemPedido[] }

export const rotulosStatus: Record<StatusPedido, string> = { AGUARDANDO_PAGAMENTO: 'Aguardando pagamento', PROCESSANDO: 'Processando', ENVIADO: 'Enviado', ENTREGUE: 'Entregue', CANCELADO: 'Cancelado' }
export const pedidos = reactive<Pedido[]>([])

function statusCliente(status: StatusPedidoApi): StatusPedido {
  if (status === 'NOVO') return 'AGUARDANDO_PAGAMENTO'
  if (status === 'PAGO' || status === 'EM_PREPARACAO') return 'PROCESSANDO'
  return status
}

export function mapearPedido(p: PedidoApi): Pedido {
  const subtotal = p.items.reduce((soma, item) => soma + item.unitPrice * item.quantity, 0)
  return { id: String(p.id), data: p.createdAt, status: statusCliente(p.status), formaPagamento: p.paymentMethod, subtotal, frete: p.shipping, desconto: p.discount, total: p.totalAmount, endereco: p.address, cliente: p.customer.name, codigoRastreamento: p.trackingCode ?? undefined, transportadora: p.trackingCode ? 'Entrega Vitrine' : undefined, itens: p.items.map(item => ({ id: item.id, nome: item.product.name, categoria: item.product.category?.name ?? 'Sem categoria', tamanho: item.product.size, cor: item.product.color, quantidade: item.quantity, precoUnitario: item.unitPrice, tema: (item.productId % 8) + 1 })) }
}

export function registrarPedido(pedidoApi: PedidoApi): Pedido {
  const pedido = mapearPedido(pedidoApi)
  const indice = pedidos.findIndex(item => item.id === pedido.id)
  if (indice >= 0) pedidos.splice(indice, 1, pedido); else pedidos.unshift(pedido)
  return pedido
}

export async function carregarPedidos(): Promise<void> {
  const resposta = await api.get<RespostaPaginada<PedidoApi>>('/orders?page=1&limit=50')
  pedidos.splice(0, pedidos.length, ...resposta.data.map(mapearPedido))
}
export async function buscarPedido(id: string): Promise<Pedido> {
  const resposta = await api.get<RespostaApi<PedidoApi>>(`/orders/${id}`)
  return registrarPedido(resposta.data)
}
export async function cancelarPedidoApi(id: string): Promise<void> { await api.delete<RespostaApi<PedidoApi>>(`/orders/${id}`); await buscarPedido(id) }
