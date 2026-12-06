import { ConflictError, ForbiddenError, NotFoundError } from '../../shared/errors'
import { ProductsRepository } from '../products/products.repository'
import { CartRepository } from './cart.repository'

export class CartService {
  constructor(private repo = new CartRepository(), private products = new ProductsRepository()) {}
  async get(userId: number) { const cart = await this.repo.getByUser(userId); if (!cart) throw new NotFoundError('Carrinho não encontrado'); return cart }
  async add(userId: number, productId: number, quantity: number) { const [cart, product] = await Promise.all([this.get(userId), this.products.findById(productId)]); if (!product) throw new NotFoundError('Produto não encontrado'); const existing = await this.repo.findItem(cart.id, productId); const finalQuantity = (existing?.quantity ?? 0) + quantity; if (finalQuantity > product.stock) throw new ConflictError('Quantidade solicitada maior que o estoque disponível'); return this.repo.saveItem({ id: existing?.id, cartId: cart.id, productId, quantity: finalQuantity }) }
  async update(userId: number, itemId: number, quantity: number) { const item = await this.repo.findItemById(itemId); if (!item) throw new NotFoundError('Item não encontrado'); if (item.cart.userId !== userId) throw new ForbiddenError(); if (quantity > item.product.stock) throw new ConflictError('Quantidade solicitada maior que o estoque disponível'); item.quantity = quantity; return this.repo.saveItem(item) }
  async remove(userId: number, itemId: number) { const item = await this.repo.findItemById(itemId); if (!item) throw new NotFoundError('Item não encontrado'); if (item.cart.userId !== userId) throw new ForbiddenError(); await this.repo.deleteItem(itemId) }
  async clear(userId: number) { const cart = await this.get(userId); await this.repo.clear(cart.id) }
}
