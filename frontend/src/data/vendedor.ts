import { reactive } from 'vue'

export type StatusPedidoVendedor = 'NOVO' | 'PAGO' | 'EM_PREPARACAO' | 'ENVIADO' | 'ENTREGUE' | 'CANCELADO'
export type StatusProduto = 'ATIVO' | 'PAUSADO'

export interface ItemVenda {
  id: number
  produtoId: number
  nome: string
  tamanho: string
  cor: string
  quantidade: number
  preco: number
  tema: number
}

export interface PedidoVendedor {
  id: string
  data: string
  cliente: string
  email: string
  status: StatusPedidoVendedor
  pagamento: string
  frete: number
  desconto: number
  endereco: string
  rastreio?: string
  itens: ItemVenda[]
}

export interface ProdutoVendedor {
  id: number
  nome: string
  categoria: string
  tamanho: string
  preco: number
  estoque: number
  estoqueMinimo: number
  vendas: number
  status: StatusProduto
  tema: number
}

export const rotulosStatusVenda: Record<StatusPedidoVendedor, string> = {
  NOVO: 'Novo pedido',
  PAGO: 'Pagamento aprovado',
  EM_PREPARACAO: 'Em preparação',
  ENVIADO: 'Enviado',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado'
}

export const produtosVendedor = reactive<ProdutoVendedor[]>([
  { id: 101, nome: 'Jaqueta Jeans Vintage Oversized', categoria: 'Jaquetas', tamanho: 'M', preco: 189.90, estoque: 1, estoqueMinimo: 2, vendas: 18, status: 'ATIVO', tema: 1 },
  { id: 102, nome: 'Camisa de Linho Manga Longa', categoria: 'Camisas', tamanho: 'G', preco: 119.90, estoque: 5, estoqueMinimo: 3, vendas: 24, status: 'ATIVO', tema: 2 },
  { id: 103, nome: 'Calça Alfaiataria Reta', categoria: 'Calças', tamanho: '40', preco: 149.90, estoque: 3, estoqueMinimo: 2, vendas: 15, status: 'ATIVO', tema: 3 },
  { id: 104, nome: 'Trench Coat Lã Batida', categoria: 'Casacos', tamanho: 'P', preco: 299, estoque: 0, estoqueMinimo: 1, vendas: 9, status: 'PAUSADO', tema: 4 },
  { id: 105, nome: 'Vestido Midi Linho Azul', categoria: 'Vestidos', tamanho: 'P', preco: 265, estoque: 7, estoqueMinimo: 2, vendas: 12, status: 'ATIVO', tema: 5 },
  { id: 106, nome: 'Bolsa Couro Clássica', categoria: 'Acessórios', tamanho: 'Único', preco: 520, estoque: 2, estoqueMinimo: 2, vendas: 7, status: 'ATIVO', tema: 6 },
  { id: 107, nome: 'Tênis Couro Minimalista', categoria: 'Calçados', tamanho: '38', preco: 290, estoque: 1, estoqueMinimo: 3, vendas: 20, status: 'ATIVO', tema: 7 },
  { id: 108, nome: 'Suéter Cashmere Grafite', categoria: 'Malhas', tamanho: 'M', preco: 219, estoque: 4, estoqueMinimo: 2, vendas: 11, status: 'ATIVO', tema: 8 }
])

export const pedidosVendedor = reactive<PedidoVendedor[]>([
  { id: 'VD-2026-1048', data: '2026-12-05T09:42:00', cliente: 'Mariana Costa', email: 'mariana.costa@exemplo.com', status: 'NOVO', pagamento: 'PIX', frete: 14.90, desconto: 20, endereco: 'Rua das Flores, 120, Apto. 302 · Centro · Fortaleza - CE · 60000-000', itens: [
    { id: 1, produtoId: 101, nome: 'Jaqueta Jeans Vintage Oversized', tamanho: 'M', cor: 'Azul Índigo', quantidade: 1, preco: 189.90, tema: 1 },
    { id: 2, produtoId: 102, nome: 'Camisa de Linho Manga Longa', tamanho: 'G', cor: 'Off-White', quantidade: 2, preco: 119.90, tema: 2 }
  ] },
  { id: 'VD-2026-1047', data: '2026-12-04T16:18:00', cliente: 'Lucas Almeida', email: 'lucas.almeida@exemplo.com', status: 'PAGO', pagamento: 'Cartão de crédito · 2x', frete: 18.90, desconto: 0, endereco: 'Av. Beira Mar, 840 · Meireles · Fortaleza - CE · 60165-121', itens: [{ id: 3, produtoId: 105, nome: 'Vestido Midi Linho Azul', tamanho: 'P', cor: 'Azul', quantidade: 1, preco: 265, tema: 5 }] },
  { id: 'VD-2026-1046', data: '2026-12-04T10:05:00', cliente: 'Beatriz Lima', email: 'beatriz.lima@exemplo.com', status: 'EM_PREPARACAO', pagamento: 'PIX', frete: 14.90, desconto: 0, endereco: 'Rua Professor Dias, 91 · Aldeota · Fortaleza - CE · 60170-310', itens: [{ id: 4, produtoId: 103, nome: 'Calça Alfaiataria Reta', tamanho: '40', cor: 'Preto', quantidade: 1, preco: 149.90, tema: 3 }] },
  { id: 'VD-2026-1045', data: '2026-12-03T14:30:00', cliente: 'Rafael Sousa', email: 'rafael.sousa@exemplo.com', status: 'ENVIADO', pagamento: 'Cartão de crédito · 3x', frete: 22.90, desconto: 30, endereco: 'Rua das Acácias, 44 · Cocó · Fortaleza - CE · 60192-250', rastreio: 'BRVT10452026', itens: [{ id: 5, produtoId: 106, nome: 'Bolsa Couro Clássica', tamanho: 'Único', cor: 'Preto', quantidade: 1, preco: 520, tema: 6 }] },
  { id: 'VD-2026-1044', data: '2026-12-01T11:20:00', cliente: 'Camila Rocha', email: 'camila.rocha@exemplo.com', status: 'ENTREGUE', pagamento: 'PIX', frete: 14.90, desconto: 0, endereco: 'Av. Santos Dumont, 2250 · Aldeota · Fortaleza - CE · 60150-161', rastreio: 'BRVT10442026', itens: [{ id: 6, produtoId: 107, nome: 'Tênis Couro Minimalista', tamanho: '38', cor: 'Branco', quantidade: 1, preco: 290, tema: 7 }] },
  { id: 'VD-2026-1043', data: '2026-11-29T08:55:00', cliente: 'João Martins', email: 'joao.martins@exemplo.com', status: 'CANCELADO', pagamento: 'Cartão de crédito · 1x', frete: 14.90, desconto: 0, endereco: 'Rua Ceará, 77 · Benfica · Fortaleza - CE · 60020-110', itens: [{ id: 7, produtoId: 108, nome: 'Suéter Cashmere Grafite', tamanho: 'M', cor: 'Grafite', quantidade: 1, preco: 219, tema: 8 }] }
])

export function subtotalPedido(pedido: PedidoVendedor): number {
  return pedido.itens.reduce((total, item) => total + item.preco * item.quantidade, 0)
}

export function totalPedido(pedido: PedidoVendedor): number {
  return subtotalPedido(pedido) + pedido.frete - pedido.desconto
}
