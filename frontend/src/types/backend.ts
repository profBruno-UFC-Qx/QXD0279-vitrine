import type { UsuarioApi } from './auth'

export type StatusProdutoApi = 'ATIVO' | 'PAUSADO'
export type StatusPedidoApi = 'NOVO' | 'PAGO' | 'EM_PREPARACAO' | 'ENVIADO' | 'ENTREGUE' | 'CANCELADO'

export interface CategoriaApi { id: number; name: string; description: string; active: boolean; createdAt: string; updatedAt: string }
export interface ProdutoApi {
  id: number; name: string; description: string; price: number; stock: number; minimumStock: number; image: string | null
  size: string; color: string; condition: string; composition: string; status: StatusProdutoApi; categoryId: number; sellerId: number
  createdAt: string; updatedAt: string; category?: CategoriaApi; seller?: UsuarioApi
}
export interface ItemCarrinhoApi { id: number; quantity: number; cartId: number; productId: number; product: ProdutoApi }
export interface CarrinhoApi { id: number; userId: number; items: ItemCarrinhoApi[]; createdAt: string; updatedAt: string }
export interface ItemPedidoApi { id: number; quantity: number; unitPrice: number; orderId: number; productId: number; product: ProdutoApi }
export interface PedidoApi {
  id: number; status: StatusPedidoApi; paymentMethod: string; shipping: number; discount: number; totalAmount: number
  address: string; trackingCode: string | null; customerId: number; customer: UsuarioApi; items: ItemPedidoApi[]; createdAt: string; updatedAt: string
}
