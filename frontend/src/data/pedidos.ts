export type StatusPedido = 'AGUARDANDO_PAGAMENTO' | 'PROCESSANDO' | 'ENVIADO' | 'ENTREGUE' | 'CANCELADO'

export interface ItemPedido {
  id: number
  nome: string
  categoria: string
  tamanho: string
  cor: string
  quantidade: number
  precoUnitario: number
  tema: number
}

export interface Pedido {
  id: string
  data: string
  status: StatusPedido
  formaPagamento: string
  subtotal: number
  frete: number
  desconto: number
  total: number
  previsaoEntrega?: string
  transportadora?: string
  codigoRastreamento?: string
  dataCancelamento?: string
  motivoCancelamento?: string
  itens: ItemPedido[]
}

export const rotulosStatus: Record<StatusPedido, string> = {
  AGUARDANDO_PAGAMENTO: 'Aguardando pagamento',
  PROCESSANDO: 'Processando',
  ENVIADO: 'Enviado',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado'
}

const jaqueta: ItemPedido = {
  id: 1,
  nome: 'Jaqueta Jeans Vintage Oversized',
  categoria: 'Jaquetas',
  tamanho: 'M',
  cor: 'Azul Índigo',
  quantidade: 1,
  precoUnitario: 189.90,
  tema: 1
}

const camisa: ItemPedido = {
  id: 2,
  nome: 'Camisa de Linho Manga Longa',
  categoria: 'Camisas',
  tamanho: 'G',
  cor: 'Off-White',
  quantidade: 2,
  precoUnitario: 119.90,
  tema: 2
}

const calca: ItemPedido = {
  id: 3,
  nome: 'Calça Alfaiataria Reta',
  categoria: 'Calças',
  tamanho: '40',
  cor: 'Preto',
  quantidade: 1,
  precoUnitario: 149.90,
  tema: 3
}

export const pedidos: Pedido[] = [
  {
    id: 'VT-2026-006',
    data: '2026-12-04T18:20:00',
    status: 'AGUARDANDO_PAGAMENTO',
    formaPagamento: 'PIX',
    subtotal: 579.60,
    frete: 14.90,
    desconto: 20,
    total: 574.50,
    itens: [{ ...jaqueta }, { ...camisa, quantidade: 2 }, { ...calca }]
  },
  {
    id: 'VT-2026-001',
    data: '2026-11-28T14:35:00',
    status: 'ENVIADO',
    formaPagamento: 'PIX',
    subtotal: 429.70,
    frete: 14.90,
    desconto: 20,
    total: 424.60,
    previsaoEntrega: '08 de dezembro de 2026',
    transportadora: 'Entrega Vitrine',
    codigoRastreamento: 'BR2026VT001',
    itens: [{ ...jaqueta }, { ...camisa, quantidade: 2 }]
  },
  {
    id: 'VT-2026-002',
    data: '2026-11-20T10:10:00',
    status: 'ENTREGUE',
    formaPagamento: 'Cartão de crédito · 2x',
    subtotal: 149.90,
    frete: 12.90,
    desconto: 0,
    total: 162.80,
    previsaoEntrega: 'Entregue em 26 de novembro de 2026',
    transportadora: 'Entrega Vitrine',
    codigoRastreamento: 'BR2026VT002',
    itens: [{ ...calca }]
  },
  {
    id: 'VT-2026-003',
    data: '2026-12-02T09:15:00',
    status: 'PROCESSANDO',
    formaPagamento: 'PIX',
    subtotal: 189.90,
    frete: 14.90,
    desconto: 0,
    total: 204.80,
    previsaoEntrega: '12 de dezembro de 2026',
    itens: [{ ...jaqueta }]
  },
  {
    id: 'VT-2026-004',
    data: '2026-12-04T16:40:00',
    status: 'AGUARDANDO_PAGAMENTO',
    formaPagamento: 'PIX',
    subtotal: 239.80,
    frete: 14.90,
    desconto: 10,
    total: 244.70,
    itens: [{ ...camisa, quantidade: 2 }]
  },
  {
    id: 'VT-2026-005',
    data: '2026-10-15T11:25:00',
    status: 'CANCELADO',
    formaPagamento: 'Cartão de crédito · 1x',
    subtotal: 149.90,
    frete: 12.90,
    desconto: 0,
    total: 162.80,
    dataCancelamento: '16 de outubro de 2026',
    motivoCancelamento: 'Cancelamento solicitado pelo cliente.',
    itens: [{ ...calca }]
  }
]
