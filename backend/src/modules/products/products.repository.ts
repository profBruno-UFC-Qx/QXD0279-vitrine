import { AppDataSource } from '../../database/data-source'
import { OrderItem } from '../../entities/OrderItem'
import { Product, ProductStatus } from '../../entities/Product'

export interface ProductFilters { page: number; limit: number; search?: string; categoryId?: number; size?: string; status?: ProductStatus; sellerId?: number; sort: 'name' | 'price' | 'createdAt' | 'stock'; order: 'ASC' | 'DESC' }

export class ProductsRepository {
  private get repo() { return AppDataSource.getRepository(Product) }
  async findById(id: number) { return this.repo.findOne({ where: { id }, relations: { category: true, seller: true } }) }
  async list(filters: ProductFilters) {
    const qb = this.repo.createQueryBuilder('p').leftJoinAndSelect('p.category', 'category').leftJoinAndSelect('p.seller', 'seller')
    if (filters.search) qb.andWhere('(LOWER(p.name) LIKE LOWER(:search) OR LOWER(p.description) LIKE LOWER(:search))', { search: `%${filters.search}%` })
    if (filters.categoryId) qb.andWhere('p.categoryId = :categoryId', { categoryId: filters.categoryId })
    if (filters.size) qb.andWhere('LOWER(p.size) = LOWER(:size)', { size: filters.size })
    if (filters.status) qb.andWhere('p.status = :status', { status: filters.status })
    if (filters.sellerId) qb.andWhere('p.sellerId = :sellerId', { sellerId: filters.sellerId })
    return qb.orderBy(`p.${filters.sort}`, filters.order).addOrderBy('p.id', filters.order).skip((filters.page - 1) * filters.limit).take(filters.limit).getManyAndCount()
  }
  async findMany(ids: number[]) { return this.repo.createQueryBuilder('p').where('p.id IN (:...ids)', { ids }).getMany() }
  async create(data: Partial<Product>) { return this.repo.save(this.repo.create(data)) }
  async save(product: Product) { return this.repo.save(product) }
  async delete(id: number) { return this.repo.delete(id) }
  async hasOrderItems(id: number) { return AppDataSource.getRepository(OrderItem).count({ where: { productId: id } }).then(count => count > 0) }
}
