import { ILike } from 'typeorm'
import { AppDataSource } from '../../database/data-source'
import { Cart } from '../../entities/Cart'
import { Order } from '../../entities/Order'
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
  async hasDependencies(id: number) {
    const [orders, products] = await Promise.all([
      AppDataSource.getRepository(Order).count({ where: { customerId: id } }),
      AppDataSource.getRepository(Product).count({ where: { sellerId: id } })
    ])
    return orders + products > 0
  }
}
