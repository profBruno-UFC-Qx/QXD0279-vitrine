import { reactive } from 'vue'

export type PapelAdmin = 'CLIENTE' | 'VENDEDOR' | 'ADMINISTRADOR'
export type StatusUsuario = 'ATIVO' | 'BLOQUEADO'

export interface UsuarioAdmin {
  id: number
  nome: string
  email: string
  papel: PapelAdmin
  status: StatusUsuario
  cadastro: string
  pedidos: number
}

export interface CategoriaAdmin {
  id: number
  nome: string
  descricao: string
  ativa: boolean
}

export const usuariosAdmin = reactive<UsuarioAdmin[]>([
  { id: 1, nome: 'Ana Luísa Mendes', email: 'ana.admin@vitrine.com', papel: 'ADMINISTRADOR', status: 'ATIVO', cadastro: '2026-02-10', pedidos: 0 },
  { id: 2, nome: 'Rodrigo Vasconcelos', email: 'rodrigo.vintage@exemplo.com', papel: 'VENDEDOR', status: 'ATIVO', cadastro: '2026-03-18', pedidos: 0 },
  { id: 3, nome: 'Mariana Costa', email: 'mariana.costa@exemplo.com', papel: 'CLIENTE', status: 'ATIVO', cadastro: '2026-05-04', pedidos: 8 },
  { id: 4, nome: 'Lucas Almeida', email: 'lucas.almeida@exemplo.com', papel: 'CLIENTE', status: 'ATIVO', cadastro: '2026-06-12', pedidos: 4 },
  { id: 5, nome: 'Beatriz Lima', email: 'beatriz.lima@exemplo.com', papel: 'CLIENTE', status: 'ATIVO', cadastro: '2026-07-01', pedidos: 6 },
  { id: 6, nome: 'Rafael Sousa', email: 'rafael.sousa@exemplo.com', papel: 'CLIENTE', status: 'BLOQUEADO', cadastro: '2026-07-29', pedidos: 2 },
  { id: 7, nome: 'Camila Rocha', email: 'camila.rocha@exemplo.com', papel: 'VENDEDOR', status: 'ATIVO', cadastro: '2026-08-16', pedidos: 3 },
  { id: 8, nome: 'João Martins', email: 'joao.martins@exemplo.com', papel: 'CLIENTE', status: 'ATIVO', cadastro: '2026-09-22', pedidos: 5 }
])

export const categoriasAdmin = reactive<CategoriaAdmin[]>([
  { id: 1, nome: 'Jaquetas', descricao: 'Jaquetas jeans, couro e modelos leves.', ativa: true },
  { id: 2, nome: 'Camisas', descricao: 'Camisas sociais, casuais e de linho.', ativa: true },
  { id: 3, nome: 'Calças', descricao: 'Jeans, alfaiataria e outros modelos.', ativa: true },
  { id: 4, nome: 'Casacos', descricao: 'Casacos e peças para dias frios.', ativa: true },
  { id: 5, nome: 'Vestidos', descricao: 'Vestidos curtos, midi e longos.', ativa: true },
  { id: 6, nome: 'Acessórios', descricao: 'Bolsas, cintos e outros acessórios.', ativa: true },
  { id: 7, nome: 'Calçados', descricao: 'Tênis, sapatos e sandálias.', ativa: true },
  { id: 8, nome: 'Malhas', descricao: 'Suéteres, cardigãs e peças de tricô.', ativa: false }
])

export const rotulosPapelAdmin: Record<PapelAdmin, string> = {
  CLIENTE: 'Cliente',
  VENDEDOR: 'Vendedor',
  ADMINISTRADOR: 'Administrador'
}
