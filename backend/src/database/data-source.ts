import 'reflect-metadata'
import { DataSource } from 'typeorm'
import { env } from '../config/env'
import { User } from '../entities/User'
import { Category } from '../entities/Category'
import { Product } from '../entities/Product'
import { Order } from '../entities/Order'
import { OrderItem } from '../entities/OrderItem'
import { Cart } from '../entities/Cart'
import { CartItem } from '../entities/CartItem'
import { RevokedToken } from '../entities/RevokedToken'
import { InitialSchema1760000000000 } from './migrations/1760000000000-InitialSchema'

export const AppDataSource = new DataSource({
  type: 'sqlite',
  database: env.DATABASE_PATH,
  entities: [User, Category, Product, Order, OrderItem, Cart, CartItem, RevokedToken],
  migrations: [InitialSchema1760000000000],
  synchronize: false,
  logging: false
})
