import type { Request, Response } from 'express'
import { parse } from '../../shared/validation'
import { AuthService } from './auth.service'
import { loginSchema, registerSchema } from './auth.schemas'

export class AuthController {
  constructor(private service = new AuthService()) {}
  register = async (req: Request, res: Response) => { const user = await this.service.register(parse(registerSchema, req.body)); res.status(201).location(`/api/v1/users/${user.id}`).json({ data: user }) }
  login = async (req: Request, res: Response) => { res.json({ data: await this.service.login(parse(loginSchema, req.body)) }) }
  me = async (req: Request, res: Response) => { res.json({ data: await this.service.me(req.user!.id) }) }
  logout = async (req: Request, res: Response) => { await this.service.logout(req.user!); res.status(204).send() }
}
