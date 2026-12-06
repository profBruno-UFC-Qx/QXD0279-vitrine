import type { Request, Response } from 'express'
import { idParamsSchema } from '../../shared/schemas'
import { parse } from '../../shared/validation'
import { UsersService } from './users.service'
import { changePasswordSchema, createUserSchema, updateProfileSchema, updateUserSchema, usersQuerySchema } from './users.schemas'

export class UsersController {
  constructor(private service = new UsersService()) {}
  list = async (req: Request, res: Response) => { res.json(await this.service.list(parse(usersQuerySchema, req.query))) }
  get = async (req: Request, res: Response) => { res.json({ data: await this.service.get(parse(idParamsSchema, req.params).id) }) }
  create = async (req: Request, res: Response) => { const data = await this.service.create(parse(createUserSchema, req.body)); res.status(201).location(`/api/v1/users/${data.id}`).json({ data }) }
  update = async (req: Request, res: Response) => { res.json({ data: await this.service.update(parse(idParamsSchema, req.params).id, parse(updateUserSchema, req.body), req.user!.id) }) }
  remove = async (req: Request, res: Response) => { await this.service.delete(parse(idParamsSchema, req.params).id, req.user!.id); res.status(204).send() }
  me = async (req: Request, res: Response) => { res.json({ data: await this.service.get(req.user!.id) }) }
  updateMe = async (req: Request, res: Response) => { res.json({ data: await this.service.updateProfile(req.user!.id, parse(updateProfileSchema, req.body)) }) }
  password = async (req: Request, res: Response) => { const input = parse(changePasswordSchema, req.body); await this.service.changePassword(req.user!.id, input.currentPassword, input.newPassword); res.status(204).send() }
}
