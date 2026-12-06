import { ILike, In } from 'typeorm'
import { AppDataSource } from '../../database/data-source'
import { Cart } from '../../entities/Cart'
import { Order, OrderStatus } from '../../entities/Order'
import { OrderItem } from '../../entities/OrderItem'
import { Product } from '../../entities/Product'
import { User, UserRole, UserStatus } from '../../entities/User'

export class UsersRepository {
  private get repo() { return AppDataSource.getRepository(User) }
  async findById(id: number) { return this.repo.findOneBy({ id }) }
  async findByEmail(email: string) { return this.repo.findOneBy({ email }) }
  async findByEmailWithPassword(email: string) { return this.repo.createQueryBuilder('u').addSelect('u.passwordHash').where('u.email = :email', { email }).getOne() }
  async list(page: number, limit: number, search?: string, role?: UserRole, status?: UserStatus) {
    const where = { ...(search ? { name: ILike(`%${search}%`) } : {}), ...(role ? { role } : {}), ...(status ? { status } : {}) }
    return this.repo.findAndCount({ where, skip: (page - 1) * limit, take: limit, order: { createdAt: 'DESC', id: 'DESC' } })
  }
  async createWithCart(data: Pick<User, 'name' | 'email' | 'passwordHash' | 'role' | 'status'>) {
    return AppDataSource.transaction(async manager => {
      const user = await manager.getRepository(User).save(manager.getRepository(User).create(data))
      if (user.role === UserRole.CLIENTE) await manager.getRepository(Cart).save(manager.getRepository(Cart).create({ userId: user.id }))
      return user
    })
  }
  async save(user: User) { return this.repo.save(user) }
  async delete(id: number) { return this.repo.delete(id) }
  async countOpenCustomerOrders(id: number) {
    return AppDataSource.getRepository(Order).count({
      where: {
        customerId: id,
        status: In([
          OrderStatus.NOVO,
          OrderStatus.PAGO,
          OrderStatus.EM_PREPARACAO,
          OrderStatus.ENVIADO
        ])
      }
    })
  }
  async countCustomerOrders(id: number) {
    return AppDataSource.getRepository(Order).count({ where: { customerId: id } })
  }
  async countSellerOrders(id: number) {
    const result = await AppDataSource.getRepository(OrderItem)
      .createQueryBuilder('item')
      .innerJoin('item.product', 'product')
      .where('product.sellerId = :id', { id })
      .select('COUNT(DISTINCT item.orderId)', 'total')
      .getRawOne<{ total: string | number }>()
    return Number(result?.total ?? 0)
  }
  async countSellerProducts(id: number) {
    return AppDataSource.getRepository(Product).count({ where: { sellerId: id } })
  }
}
