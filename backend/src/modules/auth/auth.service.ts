import bcrypt from 'bcryptjs'
import jwt, { type JwtPayload } from 'jsonwebtoken'
import { randomUUID } from 'node:crypto'
import { env } from '../../config/env'
import { UserRole, UserStatus } from '../../entities/User'
import { ConflictError, UnauthorizedError, ValidationError } from '../../shared/errors'
import { userDto } from '../../shared/dto'
import { UsersRepository } from '../users/users.repository'
import { AuthRepository } from './auth.repository'
import type { LoginInput, RegisterInput } from './auth.schemas'

export interface AuthenticatedUser { id: number; role: UserRole; jti: string; exp: number }

export class AuthService {
  constructor(private users = new UsersRepository(), private tokens = new AuthRepository()) {}
  async register(input: RegisterInput) {
    if (Buffer.byteLength(input.password, 'utf8') > 72) throw new ValidationError('A senha excede o limite permitido')
    if (await this.users.findByEmail(input.email)) throw new ConflictError('E-mail já cadastrado')
    const passwordHash = await bcrypt.hash(input.password, 10)
    const user = await this.users.createWithCart({ name: input.name, email: input.email, passwordHash, role: UserRole.CLIENTE, status: UserStatus.ATIVO })
    return userDto(user)
  }
  async login(input: LoginInput) {
    const user = await this.users.findByEmailWithPassword(input.email)
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) throw new UnauthorizedError('E-mail ou senha inválidos.')
    if (user.status !== UserStatus.ATIVO) throw new UnauthorizedError('E-mail ou senha inválidos.')
    const jti = randomUUID()
    const token = jwt.sign({ role: user.role }, env.JWT_SECRET, { subject: String(user.id), expiresIn: env.JWT_EXPIRES_IN, algorithm: 'HS256', jwtid: jti })
    return { token, user: userDto(user) }
  }
  async me(id: number) { const user = await this.users.findById(id); if (!user) throw new UnauthorizedError(); return userDto(user) }
  async logout(auth: AuthenticatedUser) { await this.tokens.revoke(auth.jti, new Date(auth.exp * 1000)) }
  decode(token: string) { return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as JwtPayload }
}
