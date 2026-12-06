import { defineStore } from 'pinia'
import { api } from '@/services/api'
import type { LoginResponse, PapelUsuario, RespostaApi, SessaoPersistida, UsuarioApi, UsuarioAutenticado } from '@/types'

export type { PapelSessao } from '@/types'

interface SessionState extends SessaoPersistida {
  sessaoExpirada: boolean
  restaurando: boolean
}

const CHAVE_SESSAO = 'vitrine-sessao'
const inicial: SessionState = { autenticado: false, id: null, nome: 'Visitante', email: '', papel: 'VISITANTE', token: null, sessaoExpirada: false, restaurando: false }

function tokenValido(token: string | null): boolean {
  if (!token) return false
  try {
    const parte = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(window.atob(parte.padEnd(Math.ceil(parte.length / 4) * 4, '='))) as { exp?: number }
    return Boolean(payload.exp && payload.exp * 1000 > Date.now())
  } catch { return false }
}

function carregar(): SessionState {
  try {
    const valor = window.localStorage.getItem(CHAVE_SESSAO)
    if (!valor) return { ...inicial }
    const salva = JSON.parse(valor) as SessaoPersistida
    if (!salva.autenticado || !salva.id || salva.papel === 'VISITANTE' || !tokenValido(salva.token)) {
      window.localStorage.removeItem(CHAVE_SESSAO)
      return { ...inicial, sessaoExpirada: Boolean(salva.token) }
    }
    return { ...salva, sessaoExpirada: false, restaurando: false }
  } catch {
    window.localStorage.removeItem(CHAVE_SESSAO)
    return { ...inicial }
  }
}

function usuarioDaApi(user: UsuarioApi): UsuarioAutenticado {
  return { id: user.id, nome: user.name, email: user.email, papel: user.role }
}

export const useSessionStore = defineStore('session', {
  state: (): SessionState => carregar(),
  getters: {
    primeiroNome: estado => estado.nome.split(/\s+/)[0],
    iniciais: estado => estado.nome.split(/\s+/).slice(0, 2).map(parte => parte[0]).join('').toUpperCase(),
    usuario: (estado): UsuarioAutenticado | null => estado.autenticado && estado.id && estado.papel !== 'VISITANTE' ? { id: estado.id, nome: estado.nome, email: estado.email, papel: estado.papel } : null
  },
  actions: {
    persistir(): void {
      const dados: SessaoPersistida = { autenticado: this.autenticado, id: this.id, nome: this.nome, email: this.email, papel: this.papel, token: this.token }
      window.localStorage.setItem(CHAVE_SESSAO, JSON.stringify(dados))
    },
    aplicar(user: UsuarioApi, token?: string | null): void {
      const usuario = usuarioDaApi(user)
      const tokenAtual = token === undefined ? this.token : token
      this.$patch({ autenticado: true, id: usuario.id, nome: usuario.nome, email: usuario.email, papel: usuario.papel, token: tokenAtual, sessaoExpirada: false })
      this.persistir()
    },
    async entrar(email: string, password: string): Promise<PapelUsuario> {
      const resposta = await api.post<RespostaApi<LoginResponse>>('/auth/login', { email, password }, { autenticado: false })
      this.aplicar(resposta.data.user, resposta.data.token)
      return resposta.data.user.role
    },
    async restaurarSessao(): Promise<void> {
      if (!this.autenticado || !this.token) return
      this.restaurando = true
      try {
        const resposta = await api.get<RespostaApi<UsuarioApi>>('/auth/me')
        this.aplicar(resposta.data)
      } catch {
        this.expirarSessao()
      } finally { this.restaurando = false }
    },
    validarSessao(): boolean {
      if (this.autenticado && tokenValido(this.token)) return true
      if (this.autenticado) this.expirarSessao()
      return false
    },
    atualizarPerfil(nome: string, email: string): void { this.nome = nome; this.email = email; this.persistir() },
    expirarSessao(): void { this.$patch({ ...inicial, sessaoExpirada: true }); window.localStorage.removeItem(CHAVE_SESSAO) },
    async sair(): Promise<void> {
      try { if (this.token) await api.post<null>('/auth/logout') } finally { this.$patch({ ...inicial }); window.localStorage.removeItem(CHAVE_SESSAO) }
    }
  }
})
