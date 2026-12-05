import { reactive } from 'vue'

export type PapelSessao = 'VISITANTE' | 'CLIENTE' | 'VENDEDOR' | 'ADMINISTRADOR'

interface SessaoUsuario {
  autenticado: boolean
  nome: string
  email: string
  papel: PapelSessao
}

const sessaoSalva = window.localStorage.getItem('vitrine-sessao')
const inicial: SessaoUsuario = sessaoSalva
  ? JSON.parse(sessaoSalva)
  : { autenticado: false, nome: 'Visitante', email: '', papel: 'VISITANTE' }

export const sessao = reactive<SessaoUsuario>(inicial)

function persistir(): void {
  window.localStorage.setItem('vitrine-sessao', JSON.stringify(sessao))
}

export function entrarNaSessao(email: string): PapelSessao {
  const normalizado = email.toLowerCase()
  if (normalizado.includes('admin')) {
    Object.assign(sessao, { autenticado: true, nome: 'Ana Luísa Mendes', email, papel: 'ADMINISTRADOR' as PapelSessao })
  } else if (normalizado.includes('vendedor') || normalizado.includes('rodrigo')) {
    Object.assign(sessao, { autenticado: true, nome: 'Rodrigo Vasconcelos', email, papel: 'VENDEDOR' as PapelSessao })
  } else {
    Object.assign(sessao, { autenticado: true, nome: 'Mariana Costa', email, papel: 'CLIENTE' as PapelSessao })
  }
  persistir()
  return sessao.papel
}

export function sairDaSessao(): void {
  Object.assign(sessao, { autenticado: false, nome: 'Visitante', email: '', papel: 'VISITANTE' as PapelSessao })
  window.localStorage.removeItem('vitrine-sessao')
}

export function iniciaisSessao(): string {
  return sessao.nome.split(/\s+/).slice(0, 2).map(parte => parte[0]).join('').toUpperCase()
}
