import type { UserRole } from '../entities/User'

declare global {
  namespace Express {
    interface Request {
      user?: { id: number; role: UserRole; jti: string; exp: number }
      token?: string
    }
  }
}
export {}
