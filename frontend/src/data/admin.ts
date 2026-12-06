import { reactive } from 'vue'
import { api } from '@/services/api'
import type { CategoriaApi, PapelUsuario, RespostaPaginada, UsuarioApi } from '@/types'

export type PapelAdmin = PapelUsuario
export type StatusUsuario = 'ATIVO' | 'BLOQUEADO'
export interface UsuarioAdmin { id: number; nome: string; email: string; papel: PapelAdmin; status: StatusUsuario; cadastro: string; pedidos: number }
export interface CategoriaAdmin { id: number; nome: string; descricao: string; ativa: boolean }
export const usuariosAdmin = reactive<UsuarioAdmin[]>([])
export const categoriasAdmin = reactive<CategoriaAdmin[]>([])
export const rotulosPapelAdmin: Record<PapelAdmin, string> = { CLIENTE: 'Cliente', VENDEDOR: 'Vendedor', ADMINISTRADOR: 'Administrador' }

export function mapearUsuario(u: UsuarioApi): UsuarioAdmin { return { id: u.id, nome: u.name, email: u.email, papel: u.role, status: u.status, cadastro: u.createdAt.slice(0, 10), pedidos: 0 } }
export function mapearCategoria(c: CategoriaApi): CategoriaAdmin { return { id: c.id, nome: c.name, descricao: c.description, ativa: c.active } }
export async function carregarUsuarios(): Promise<void> { const resposta = await api.get<RespostaPaginada<UsuarioApi>>('/users?page=1&limit=50'); usuariosAdmin.splice(0, usuariosAdmin.length, ...resposta.data.map(mapearUsuario)) }
export async function carregarCategorias(): Promise<void> { const resposta = await api.get<{ data: CategoriaApi[] }>('/categories'); categoriasAdmin.splice(0, categoriasAdmin.length, ...resposta.data.map(mapearCategoria)) }
export async function salvarUsuarioApi(usuario: Partial<UsuarioAdmin> & { nome: string; email: string; papel: PapelAdmin; status: StatusUsuario }, id?: number): Promise<void> { if (id) await api.patch(`/users/${id}`, { name: usuario.nome, email: usuario.email, role: usuario.papel, status: usuario.status }); else await api.post('/users', { name: usuario.nome, email: usuario.email, password: 'Temporaria123!', role: usuario.papel, status: usuario.status }); await carregarUsuarios() }
export async function excluirUsuarioApi(id: number): Promise<void> { await api.delete(`/users/${id}`); await carregarUsuarios() }
export async function salvarCategoriaApi(categoria: { nome: string; descricao: string; ativa: boolean }, id?: number): Promise<void> { if (id) await api.patch(`/categories/${id}`, { name: categoria.nome, description: categoria.descricao, active: categoria.ativa }); else await api.post('/categories', { name: categoria.nome, description: categoria.descricao, active: categoria.ativa }); await carregarCategorias() }
export async function excluirCategoriaApi(id: number): Promise<void> { await api.delete(`/categories/${id}`); await carregarCategorias() }
