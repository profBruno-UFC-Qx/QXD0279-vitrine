import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
import { User } from './User'
import { OrderItem } from './OrderItem'

export enum OrderStatus { NOVO = 'NOVO', PAGO = 'PAGO', EM_PREPARACAO = 'EM_PREPARACAO', ENVIADO = 'ENVIADO', ENTREGUE = 'ENTREGUE', CANCELADO = 'CANCELADO' }

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn() id!: number
  @Column({ type: 'simple-enum', enum: OrderStatus, default: OrderStatus.NOVO }) status!: OrderStatus
  @Column({ name: 'payment_method', type: 'varchar', length: 80 }) paymentMethod!: string
  @Column({ type: 'real', default: 0 }) shipping!: number
  @Column({ type: 'real', default: 0 }) discount!: number
  @Column({ name: 'total_amount', type: 'real' }) totalAmount!: number
  @Column({ type: 'varchar', length: 500 }) address!: string
  @Column({ name: 'tracking_code', type: 'varchar', nullable: true, length: 100 }) trackingCode!: string | null
  @Column({ name: 'customer_id', type: 'integer' }) customerId!: number
  @ManyToOne(() => User, user => user.orders, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customer_id' }) customer!: User
  @OneToMany(() => OrderItem, item => item.order) items!: OrderItem[]
  @CreateDateColumn({ name: 'created_at', type: 'datetime' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' }) updatedAt!: Date
}
