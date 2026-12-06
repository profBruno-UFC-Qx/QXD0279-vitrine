import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { env } from '../config/env'
import { UserRole, UserStatus } from '../entities/User'
import { UnauthorizedError } from '../shared/errors'
import { AuthRepository } from '../modules/auth/auth.repository'
import { UsersRepository } from '../modules/users/users.repository'

const payloadSchema = z.object({ sub: z.string().regex(/^\d+$/), role: z.nativeEnum(UserRole), jti: z.string().uuid(), exp: z.number().int().positive() })
const tokens = new AuthRepository()
const users = new UsersRepository()

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization
  if (!authorization?.startsWith('Bearer ')) throw new UnauthorizedError('Token não informado')
  const token = authorization.slice(7)
  let decoded: unknown
  try { decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) } catch { throw new UnauthorizedError('Token inválido ou expirado') }
  const parsed = payloadSchema.safeParse(decoded)
  if (!parsed.success || await tokens.isRevoked(parsed.data.jti)) throw new UnauthorizedError('Token inválido ou revogado')
  const user = await users.findById(Number(parsed.data.sub))
  if (!user || user.status !== UserStatus.ATIVO || user.role !== parsed.data.role) throw new UnauthorizedError('Usuário inválido ou bloqueado')
  req.user = { id: user.id, role: user.role, jti: parsed.data.jti, exp: parsed.data.exp }
  req.token = token
  next()
}
