import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm'
import { Order } from './Order'
import { Product } from './Product'

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn() id!: number
  @Column({ type: 'integer' }) quantity!: number
  @Column({ name: 'unit_price', type: 'real' }) unitPrice!: number
  @Column({ name: 'order_id', type: 'integer' }) orderId!: number
  @ManyToOne(() => Order, order => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' }) order!: Order
  @Column({ name: 'product_id', type: 'integer' }) productId!: number
  @ManyToOne(() => Product, product => product.orderItems, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' }) product!: Product
}
