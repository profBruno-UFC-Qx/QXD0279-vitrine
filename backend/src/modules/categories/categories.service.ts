import { ConflictError, NotFoundError } from '../../shared/errors'
import type { CreateCategoryInput, UpdateCategoryInput } from './categories.schemas'
import { CategoriesRepository } from './categories.repository'

export class CategoriesService {
  constructor(private repo = new CategoriesRepository()) {}
  async list(search?: string, active?: boolean) { const data = await this.repo.list(search, active); return { data, meta: { total: data.length } } }
  async get(id: number) { const item = await this.repo.findById(id); if (!item) throw new NotFoundError('Categoria não encontrada'); return item }
  async create(input: CreateCategoryInput) { if (await this.repo.findByName(input.name)) throw new ConflictError('Categoria já cadastrada'); return this.repo.create(input) }
  async update(id: number, input: UpdateCategoryInput) { const item = await this.get(id); if (input.name && input.name !== item.name && await this.repo.findByName(input.name)) throw new ConflictError('Categoria já cadastrada'); Object.assign(item, input); return this.repo.save(item) }
  async delete(id: number) { await this.get(id); if (await this.repo.countProducts(id)) throw new ConflictError('Categoria possui produtos relacionados'); await this.repo.delete(id) }
}
