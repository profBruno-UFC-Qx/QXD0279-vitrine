import { Column, CreateDateColumn, Entity, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
import { Product } from './Product'
import { Order } from './Order'
import { Cart } from './Cart'

export enum UserRole { CLIENTE = 'CLIENTE', VENDEDOR = 'VENDEDOR', ADMINISTRADOR = 'ADMINISTRADOR' }
export enum UserStatus { ATIVO = 'ATIVO', BLOQUEADO = 'BLOQUEADO' }

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id!: number
  @Column({ type: 'varchar', length: 120 }) name!: string
  @Column({ type: 'varchar', unique: true, length: 180 }) email!: string
  @Column({ name: 'password_hash', type: 'varchar', select: false }) passwordHash!: string
  @Column({ type: 'simple-enum', enum: UserRole, default: UserRole.CLIENTE }) role!: UserRole
  @Column({ type: 'simple-enum', enum: UserStatus, default: UserStatus.ATIVO }) status!: UserStatus
  @CreateDateColumn({ name: 'created_at', type: 'datetime' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' }) updatedAt!: Date
  @OneToMany(() => Product, product => product.seller) products!: Product[]
  @OneToMany(() => Order, order => order.customer) orders!: Order[]
  @OneToOne(() => Cart, cart => cart.user) cart!: Cart
}
