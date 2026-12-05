import { AppDataSource } from '../../database/data-source'
import { Cart } from '../../entities/Cart'
import { CartItem } from '../../entities/CartItem'

export class CartRepository {
  private get cartRepo() { return AppDataSource.getRepository(Cart) }
  private get itemRepo() { return AppDataSource.getRepository(CartItem) }
  async getByUser(userId: number) { return this.cartRepo.findOne({ where: { userId }, relations: { items: { product: { category: true } } } }) }
  async findItem(cartId: number, productId: number) { return this.itemRepo.findOneBy({ cartId, productId }) }
  async findItemById(id: number) { return this.itemRepo.findOne({ where: { id }, relations: { cart: true, product: true } }) }
  async saveItem(item: Partial<CartItem>) { return this.itemRepo.save(this.itemRepo.create(item)) }
  async deleteItem(id: number) { return this.itemRepo.delete(id) }
  async clear(cartId: number) { return this.itemRepo.delete({ cartId }) }
}
