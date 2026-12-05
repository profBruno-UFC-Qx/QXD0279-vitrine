import { AppDataSource } from '../../database/data-source'
import { CartItem } from '../../entities/CartItem'
import { Order, OrderStatus } from '../../entities/Order'
import { OrderItem } from '../../entities/OrderItem'
import { Product } from '../../entities/Product'

export interface OrderFilters { page: number; limit: number; status?: OrderStatus; customerId?: number; sellerId?: number }
export interface CheckoutData { customerId: number; paymentMethod: string; shipping: number; discount: number; address: string; items: { product: Product; quantity: number }[]; cartId: number }

export class OrdersRepository {
  private get repo() { return AppDataSource.getRepository(Order) }
  async findById(id: number) { return this.repo.findOne({ where: { id }, relations: { customer: true, items: { product: { category: true, seller: true } } } }) }
  async list(filters: OrderFilters) {
    const qb = this.repo.createQueryBuilder('o').leftJoinAndSelect('o.customer', 'customer').leftJoinAndSelect('o.items', 'items').leftJoinAndSelect('items.product', 'product').leftJoinAndSelect('product.category', 'category')
    if (filters.status) qb.andWhere('o.status = :status', { status: filters.status })
    if (filters.customerId) qb.andWhere('o.customerId = :customerId', { customerId: filters.customerId })
    if (filters.sellerId) qb.andWhere('product.sellerId = :sellerId', { sellerId: filters.sellerId }).distinct(true)
    return qb.orderBy('o.createdAt', 'DESC').addOrderBy('o.id', 'DESC').skip((filters.page - 1) * filters.limit).take(filters.limit).getManyAndCount()
  }
  async save(order: Order) { return this.repo.save(order) }
  async checkout(data: CheckoutData) {
    return AppDataSource.transaction(async manager => {
      const subtotal = data.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
      const order = await manager.getRepository(Order).save(manager.getRepository(Order).create({ customerId: data.customerId, paymentMethod: data.paymentMethod, shipping: data.shipping, discount: data.discount, totalAmount: subtotal + data.shipping - data.discount, address: data.address, status: OrderStatus.PAGO }))
      const items = data.items.map(item => manager.getRepository(OrderItem).create({ orderId: order.id, productId: item.product.id, quantity: item.quantity, unitPrice: item.product.price }))
      await manager.getRepository(OrderItem).save(items)
      for (const item of data.items) await manager.getRepository(Product).decrement({ id: item.product.id }, 'stock', item.quantity)
      await manager.getRepository(CartItem).delete({ cartId: data.cartId })
      return manager.getRepository(Order).findOneOrFail({ where: { id: order.id }, relations: { customer: true, items: { product: { category: true, seller: true } } } })
    })
  }
}
