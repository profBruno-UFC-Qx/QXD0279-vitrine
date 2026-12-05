import type { Request, Response } from 'express'
import { idParamsSchema } from '../../shared/schemas'
import { parse } from '../../shared/validation'
import { CartService } from './cart.service'
import { addCartItemSchema, updateCartItemSchema } from './cart.schemas'

export class CartController {
  constructor(private service = new CartService()) {}
  get = async (req: Request, res: Response) => { res.json({ data: await this.service.get(req.user!.id) }) }
  add = async (req: Request, res: Response) => { const input = parse(addCartItemSchema, req.body); const data = await this.service.add(req.user!.id, input.productId, input.quantity); res.status(201).json({ data }) }
  update = async (req: Request, res: Response) => { const input = parse(updateCartItemSchema, req.body); res.json({ data: await this.service.update(req.user!.id, parse(idParamsSchema, req.params).id, input.quantity) }) }
  remove = async (req: Request, res: Response) => { await this.service.remove(req.user!.id, parse(idParamsSchema, req.params).id); res.status(204).send() }
  clear = async (req: Request, res: Response) => { await this.service.clear(req.user!.id); res.status(204).send() }
}
