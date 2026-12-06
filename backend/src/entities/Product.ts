import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
import { Category } from './Category'
import { User } from './User'
import { OrderItem } from './OrderItem'
import { CartItem } from './CartItem'

export enum ProductStatus { ATIVO = 'ATIVO', PAUSADO = 'PAUSADO' }

@Entity('products')
@Index(['name'])
export class Product {
  @PrimaryGeneratedColumn() id!: number
  @Column({ type: 'varchar', length: 160 }) name!: string
  @Column({ type: 'varchar', length: 1000 }) description!: string
  @Column({ type: 'real' }) price!: number
  @Column({ type: 'integer', default: 0 }) stock!: number
  @Column({ name: 'minimum_stock', type: 'integer', default: 1 }) minimumStock!: number
  @Column({ type: 'varchar', nullable: true }) image!: string | null
  @Column({ type: 'varchar', length: 30, default: 'Único' }) size!: string
  @Column({ type: 'varchar', length: 50, default: 'Não informada' }) color!: string
  @Column({ type: 'varchar', length: 60, default: 'Bom estado' }) condition!: string
  @Column({ type: 'varchar', length: 120, default: 'Não informada' }) composition!: string
  @Column({ type: 'simple-enum', enum: ProductStatus, default: ProductStatus.ATIVO }) status!: ProductStatus
  @Column({ name: 'category_id', type: 'integer' }) categoryId!: number
  @ManyToOne(() => Category, category => category.products, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' }) category!: Category
  @Column({ name: 'seller_id', type: 'integer' }) sellerId!: number
  @ManyToOne(() => User, user => user.products, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'seller_id' }) seller!: User
  @CreateDateColumn({ name: 'created_at', type: 'datetime' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' }) updatedAt!: Date
  @OneToMany(() => OrderItem, item => item.product) orderItems!: OrderItem[]
  @OneToMany(() => CartItem, item => item.product) cartItems!: CartItem[]
}
