import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm'
import { Cart } from './Cart'
import { Product } from './Product'

@Entity('cart_items')
@Index(['cartId', 'productId'], { unique: true })
export class CartItem {
  @PrimaryGeneratedColumn() id!: number
  @Column({ type: 'integer', default: 1 }) quantity!: number
  @Column({ name: 'cart_id', type: 'integer' }) cartId!: number
  @ManyToOne(() => Cart, cart => cart.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cart_id' }) cart!: Cart
  @Column({ name: 'product_id', type: 'integer' }) productId!: number
  @ManyToOne(() => Product, product => product.cartItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' }) product!: Product
}
