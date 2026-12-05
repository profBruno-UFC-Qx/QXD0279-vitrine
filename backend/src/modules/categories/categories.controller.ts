import type { Request, Response } from 'express'
import { idParamsSchema } from '../../shared/schemas'
import { parse } from '../../shared/validation'
import { CategoriesService } from './categories.service'
import { categoriesQuerySchema, createCategorySchema, updateCategorySchema } from './categories.schemas'

export class CategoriesController {
  constructor(private service = new CategoriesService()) {}
  list = async (req: Request, res: Response) => { const q = parse(categoriesQuerySchema, req.query); res.json(await this.service.list(q.search, q.active)) }
  get = async (req: Request, res: Response) => { res.json({ data: await this.service.get(parse(idParamsSchema, req.params).id) }) }
  create = async (req: Request, res: Response) => { const data = await this.service.create(parse(createCategorySchema, req.body)); res.status(201).location(`/api/v1/categories/${data.id}`).json({ data }) }
  update = async (req: Request, res: Response) => { res.json({ data: await this.service.update(parse(idParamsSchema, req.params).id, parse(updateCategorySchema, req.body)) }) }
  remove = async (req: Request, res: Response) => { await this.service.delete(parse(idParamsSchema, req.params).id); res.status(204).send() }
}
