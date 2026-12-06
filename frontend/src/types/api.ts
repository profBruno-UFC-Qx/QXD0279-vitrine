export type EstadoRequisicao = 'ocioso' | 'carregando' | 'sucesso' | 'erro' | 'vazio'

export interface DetalheErroApi {
  field: string
  message: string
}

export interface RespostaErroApi {
  error?: {
    code: string
    message: string
    details?: DetalheErroApi[]
  }
}

export interface RespostaApi<T> {
  data: T
}

export interface MetaPagina {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface RespostaPaginada<T> {
  data: T[]
  meta: MetaPagina
}

export interface Pagina<T> {
  itens: T[]
  pagina: number
  limite: number
  total: number
  totalPaginas: number
}
