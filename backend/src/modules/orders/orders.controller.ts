import type { Request, Response } from 'express'
import { UserRole } from '../../entities/User'
import { idParamsSchema } from '../../shared/schemas'
import { parse } from '../../shared/validation'
import { OrdersService } from './orders.service'
import { checkoutSchema, ordersQuerySchema, updateOrderStatusSchema } from './orders.schemas'

export class OrdersController {
  constructor(private service = new OrdersService()) {}
  list = async (req: Request, res: Response) => { const q = parse(ordersQuerySchema, req.query); const ownership = req.user!.role === UserRole.CLIENTE ? { customerId: req.user!.id } : req.user!.role === UserRole.VENDEDOR ? { sellerId: req.user!.id } : {}; res.json(await this.service.list({ ...q, ...ownership })) }
  get = async (req: Request, res: Response) => { res.json({ data: await this.service.get(parse(idParamsSchema, req.params).id, req.user!) }) }
  checkout = async (req: Request, res: Response) => { const data = await this.service.checkout(req.user!.id, parse(checkoutSchema, req.body)); res.status(201).location(`/api/v1/orders/${data.id}`).json({ data }) }
  status = async (req: Request, res: Response) => { const input = parse(updateOrderStatusSchema, req.body); res.json({ data: await this.service.updateStatus(parse(idParamsSchema, req.params).id, input.status, input.trackingCode, req.user!) }) }
  cancel = async (req: Request, res: Response) => { res.json({ data: await this.service.cancel(parse(idParamsSchema, req.params).id, req.user!.id) }) }
}
