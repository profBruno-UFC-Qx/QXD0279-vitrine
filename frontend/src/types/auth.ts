export type PapelUsuario = "CLIENTE" | "VENDEDOR" | "ADMINISTRADOR";
export type PapelSessao = PapelUsuario | "VISITANTE";

export interface UsuarioAutenticado {
  id: number;
  nome: string;
  email: string;
  papel: PapelUsuario;
}

export interface LoginResponse {
  token: string;
  usuario: UsuarioAutenticado;
}

export interface SessaoPersistida {
  autenticado: boolean;
  nome: string;
  email: string;
  papel: PapelSessao;
  token: string | null;
}

export interface JwtPayload {
  sub: number;
  email: string;
  papel: PapelUsuario;
  iat: number;
  exp: number;
}
