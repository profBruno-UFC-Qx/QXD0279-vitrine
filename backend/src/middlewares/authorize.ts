import type { NextFunction, Request, Response } from 'express'
import type { UserRole } from '../entities/User'
import { ForbiddenError, UnauthorizedError } from '../shared/errors'

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new UnauthorizedError()
    if (!roles.includes(req.user.role)) throw new ForbiddenError()
    next()
  }
}
