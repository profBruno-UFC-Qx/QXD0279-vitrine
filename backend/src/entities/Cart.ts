import { CreateDateColumn, Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn, Column } from 'typeorm'
import { User } from './User'
import { CartItem } from './CartItem'

@Entity('carts')
export class Cart {
  @PrimaryGeneratedColumn() id!: number
  @Column({ name: 'user_id', type: 'integer', unique: true }) userId!: number
  @OneToOne(() => User, user => user.cart, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' }) user!: User
  @OneToMany(() => CartItem, item => item.cart) items!: CartItem[]
  @CreateDateColumn({ name: 'created_at', type: 'datetime' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' }) updatedAt!: Date
}
