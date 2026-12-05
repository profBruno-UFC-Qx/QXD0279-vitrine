import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
import { Product } from './Product'

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn() id!: number
  @Column({ type: 'varchar', unique: true, length: 80 }) name!: string
  @Column({ type: 'varchar', length: 500, default: '' }) description!: string
  @Column({ type: 'boolean', default: true }) active!: boolean
  @CreateDateColumn({ name: 'created_at', type: 'datetime' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' }) updatedAt!: Date
  @OneToMany(() => Product, product => product.category) products!: Product[]
}
