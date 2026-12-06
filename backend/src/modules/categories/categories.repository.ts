import { ILike } from 'typeorm'
import { AppDataSource } from '../../database/data-source'
import { Category } from '../../entities/Category'
import { Product } from '../../entities/Product'

export class CategoriesRepository {
  private get repo() { return AppDataSource.getRepository(Category) }
  async findById(id: number) { return this.repo.findOneBy({ id }) }
  async findByName(name: string) { return this.repo.findOneBy({ name }) }
  async list(search?: string, active?: boolean) { return this.repo.find({ where: { ...(search ? { name: ILike(`%${search}%`) } : {}), ...(active === undefined ? {} : { active }) }, order: { name: 'ASC', id: 'ASC' } }) }
  async create(data: Partial<Category>) { return this.repo.save(this.repo.create(data)) }
  async save(category: Category) { return this.repo.save(category) }
  async delete(id: number) { return this.repo.delete(id) }
  async countProducts(id: number) { return AppDataSource.getRepository(Product).count({ where: { categoryId: id } }) }
}
