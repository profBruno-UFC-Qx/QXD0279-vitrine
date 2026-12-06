import type { Request, Response } from 'express'
import { idParamsSchema } from '../../shared/schemas'
import { parse } from '../../shared/validation'
import { ProductsService } from './products.service'
import { createProductSchema, productsQuerySchema, replaceProductSchema, updateProductSchema, updateStockSchema } from './products.schemas'

export class ProductsController {
  constructor(private service = new ProductsService()) {}
  listPublic = async (req: Request, res: Response) => { res.json(await this.service.list(parse(productsQuerySchema, req.query), true)) }
  listMine = async (req: Request, res: Response) => { const q = parse(productsQuerySchema, req.query); res.json(await this.service.list({ ...q, sellerId: req.user!.id })) }
  listManage = async (req: Request, res: Response) => { res.json(await this.service.list(parse(productsQuerySchema, req.query))) }
  get = async (req: Request, res: Response) => { res.json({ data: await this.service.get(parse(idParamsSchema, req.params).id) }) }
  create = async (req: Request, res: Response) => { const data = await this.service.create(parse(createProductSchema, req.body), req.user!); res.status(201).location(`/api/v1/products/${data.id}`).json({ data }) }
  replace = async (req: Request, res: Response) => { res.json({ data: await this.service.replace(parse(idParamsSchema, req.params).id, parse(replaceProductSchema, req.body), req.user!) }) }
  update = async (req: Request, res: Response) => { res.json({ data: await this.service.update(parse(idParamsSchema, req.params).id, parse(updateProductSchema, req.body), req.user!) }) }
  stock = async (req: Request, res: Response) => { const input = parse(updateStockSchema, req.body); res.json({ data: await this.service.updateStock(parse(idParamsSchema, req.params).id, input.stock, input.minimumStock, req.user!) }) }
  remove = async (req: Request, res: Response) => { await this.service.delete(parse(idParamsSchema, req.params).id); res.status(204).send() }
}
