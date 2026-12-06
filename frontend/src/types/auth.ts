export type PapelUsuario = 'CLIENTE' | 'VENDEDOR' | 'ADMINISTRADOR'
export type PapelSessao = PapelUsuario | 'VISITANTE'

export interface UsuarioAutenticado {
  id: number
  nome: string
  email: string
  papel: PapelUsuario
}

export interface UsuarioApi {
  id: number
  name: string
  email: string
  role: PapelUsuario
  status: 'ATIVO' | 'BLOQUEADO'
  createdAt: string
  updatedAt: string
}

export interface LoginResponse {
  token: string
  user: UsuarioApi
}

export interface SessaoPersistida {
  autenticado: boolean
  id: number | null
  nome: string
  email: string
  papel: PapelSessao
  token: string | null
}

export interface JwtPayload {
  sub: string
  role: PapelUsuario
  jti: string
  iat: number
  exp: number
}
