import bcrypt from 'bcryptjs'
import { UserRole, UserStatus } from '../../entities/User'
import { ConflictError, ForbiddenError, NotFoundError } from '../../shared/errors'
import { pageMeta, userDto } from '../../shared/dto'
import type { CreateUserInput, UpdateUserInput } from './users.schemas'
import { UsersRepository } from './users.repository'

export class UsersService {
  constructor(private repo = new UsersRepository()) {}
  async get(id: number) { const user = await this.repo.findById(id); if (!user) throw new NotFoundError('Usuário não encontrado'); return userDto(user) }
  async list(query: { page: number; limit: number; search?: string; role?: UserRole; status?: UserStatus }) { const [users, total] = await this.repo.list(query.page, query.limit, query.search, query.role, query.status); return { data: users.map(userDto), meta: pageMeta(query.page, query.limit, total) } }
  async create(input: CreateUserInput) { if (await this.repo.findByEmail(input.email)) throw new ConflictError('E-mail já cadastrado'); const passwordHash = await bcrypt.hash(input.password, 10); return userDto(await this.repo.createWithCart({ ...input, passwordHash })) }
  async update(id: number, input: UpdateUserInput, actorId: number) { const user = await this.repo.findById(id); if (!user) throw new NotFoundError('Usuário não encontrado'); if (input.email && input.email !== user.email && await this.repo.findByEmail(input.email)) throw new ConflictError('E-mail já cadastrado'); if (id === actorId && (input.role || input.status === UserStatus.BLOQUEADO)) throw new ForbiddenError('Você não pode remover os próprios privilégios ou bloquear sua conta'); Object.assign(user, input); return userDto(await this.repo.save(user)) }
  async updateProfile(id: number, input: { name?: string; email?: string }) { const user = await this.repo.findById(id); if (!user) throw new NotFoundError('Usuário não encontrado'); if (input.email && input.email !== user.email && await this.repo.findByEmail(input.email)) throw new ConflictError('E-mail já cadastrado'); Object.assign(user, input); return userDto(await this.repo.save(user)) }
  async changePassword(id: number, currentPassword: string, newPassword: string) { const user = await this.repo.findByEmailWithPassword((await this.get(id)).email); if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) throw new ForbiddenError('Senha atual incorreta'); user.passwordHash = await bcrypt.hash(newPassword, 10); await this.repo.save(user) }
  async delete(id: number, actorId: number) { if (id === actorId) throw new ForbiddenError('Você não pode excluir sua própria conta'); if (!await this.repo.findById(id)) throw new NotFoundError('Usuário não encontrado'); if (await this.repo.hasDependencies(id)) throw new ConflictError('Usuário possui pedidos ou produtos relacionados'); await this.repo.delete(id) }
}
