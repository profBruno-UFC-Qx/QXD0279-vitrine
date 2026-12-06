import { ProductStatus } from '../../entities/Product'
import { UserRole } from '../../entities/User'
import { ConflictError, ForbiddenError, NotFoundError } from '../../shared/errors'
import { pageMeta } from '../../shared/dto'
import { CategoriesRepository } from '../categories/categories.repository'
import { UsersRepository } from '../users/users.repository'
import type { ProductInput, UpdateProductInput } from './products.schemas'
import { ProductsRepository, type ProductFilters } from './products.repository'

export class ProductsService {
  constructor(private repo = new ProductsRepository(), private categories = new CategoriesRepository(), private users = new UsersRepository()) {}
  async list(filters: ProductFilters, publicOnly = false) { if (publicOnly) filters.status = ProductStatus.ATIVO; const [data, total] = await this.repo.list(filters); return { data, meta: pageMeta(filters.page, filters.limit, total) } }
  async get(id: number) { const product = await this.repo.findById(id); if (!product) throw new NotFoundError('Produto não encontrado'); return product }
  private async validateRelations(categoryId: number, sellerId: number) { const [category, seller] = await Promise.all([this.categories.findById(categoryId), this.users.findById(sellerId)]); if (!category) throw new NotFoundError('Categoria não encontrada'); if (!seller || ![UserRole.VENDEDOR, UserRole.ADMINISTRADOR].includes(seller.role)) throw new NotFoundError('Vendedor não encontrado') }
  async create(input: ProductInput, actor: { id: number; role: UserRole }) { const sellerId = actor.role === UserRole.VENDEDOR ? actor.id : input.sellerId; if (!sellerId) throw new ConflictError('Informe o vendedor responsável'); await this.validateRelations(input.categoryId, sellerId); return this.repo.create({ ...input, sellerId }) }
  async replace(id: number, input: ProductInput, actor: { id: number; role: UserRole }) { return this.update(id, input, actor, true) }
  async update(id: number, input: UpdateProductInput, actor: { id: number; role: UserRole }, _replace = false) { if (actor.role !== UserRole.ADMINISTRADOR) throw new ForbiddenError(); const product = await this.get(id); const sellerId = input.sellerId ?? product.sellerId; await this.validateRelations(input.categoryId ?? product.categoryId, sellerId); Object.assign(product, input, { sellerId }); return this.repo.save(product) }
  async updateStock(id: number, stock: number, minimumStock: number | undefined, actor: { id: number; role: UserRole }) { const product = await this.get(id); if (actor.role === UserRole.VENDEDOR && product.sellerId !== actor.id) throw new ForbiddenError(); product.stock = stock; if (minimumStock !== undefined) product.minimumStock = minimumStock; if (stock === 0) product.status = ProductStatus.PAUSADO; return this.repo.save(product) }
  async delete(id: number) { await this.get(id); if (await this.repo.hasOrderItems(id)) throw new ConflictError('Este produto já possui pedidos relacionados e não pode ser excluído. Pause o produto para removê-lo do catálogo.'); await this.repo.delete(id) }
}
