import { pinia } from '@/stores'
import { useSessionStore } from '@/stores/session'
import type { RespostaErroApi } from '@/types'

const API_URL = process.env.VUE_APP_API_URL ?? 'http://localhost:3000/api/v1'

interface OpcoesApi extends RequestInit {
  autenticado?: boolean
}

export class ApiError extends Error {
  constructor(public status: number, mensagem: string, public detalhes?: RespostaErroApi) {
    super(mensagem)
    this.name = 'ApiError'
  }
}

function redirecionarSessaoExpirada(): void {
  const sessionStore = useSessionStore(pinia)
  const destino = window.location.hash.slice(1) || '/'
  sessionStore.expirarSessao()
  window.location.hash = `#/login?motivo=expirada&redirect=${encodeURIComponent(destino)}`
}

async function requisicao<T>(caminho: string, opcoes: OpcoesApi = {}): Promise<T> {
  const sessionStore = useSessionStore(pinia)
  const { autenticado = true, headers: recebidos, ...configuracao } = opcoes
  const headers = new Headers(recebidos)

  if (configuracao.body && !(configuracao.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (autenticado && sessionStore.token) headers.set('Authorization', `Bearer ${sessionStore.token}`)

  let resposta: Response
  try {
    resposta = await fetch(`${API_URL}${caminho}`, { ...configuracao, headers })
  } catch {
    throw new ApiError(0, 'Não foi possível conectar ao servidor.')
  }

  const dados = resposta.status === 204 ? null : await resposta.json().catch(() => null)
  if (!resposta.ok) {
    const erro = (dados ?? {}) as RespostaErroApi
    if (resposta.status === 401 && autenticado) redirecionarSessaoExpirada()
    throw new ApiError(resposta.status, erro.error?.message ?? 'Não foi possível concluir a operação.', erro)
  }
  return dados as T
}

export const api = {
  get: <T>(caminho: string, opcoes?: OpcoesApi) => requisicao<T>(caminho, { ...opcoes, method: 'GET' }),
  post: <T>(caminho: string, corpo?: unknown, opcoes?: OpcoesApi) => requisicao<T>(caminho, { ...opcoes, method: 'POST', body: corpo === undefined ? undefined : JSON.stringify(corpo) }),
  put: <T>(caminho: string, corpo?: unknown, opcoes?: OpcoesApi) => requisicao<T>(caminho, { ...opcoes, method: 'PUT', body: corpo === undefined ? undefined : JSON.stringify(corpo) }),
  patch: <T>(caminho: string, corpo?: unknown, opcoes?: OpcoesApi) => requisicao<T>(caminho, { ...opcoes, method: 'PATCH', body: corpo === undefined ? undefined : JSON.stringify(corpo) }),
  delete: <T>(caminho: string, opcoes?: OpcoesApi) => requisicao<T>(caminho, { ...opcoes, method: 'DELETE' })
}
