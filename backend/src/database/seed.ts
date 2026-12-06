import bcrypt from 'bcryptjs'
import { AppDataSource } from './data-source'
import { User, UserRole, UserStatus } from '../entities/User'
import { Cart } from '../entities/Cart'
import { Category } from '../entities/Category'
import { Product, ProductStatus } from '../entities/Product'
import { Order, OrderStatus } from '../entities/Order'
import { OrderItem } from '../entities/OrderItem'

const credentials = [
  { name: 'Ana Luísa Mendes', email: 'admin@vitrine.com', password: 'Admin123!', role: UserRole.ADMINISTRADOR },
  { name: 'Rodrigo Vasconcelos', email: 'vendedor@vitrine.com', password: 'Vendedor123!', role: UserRole.VENDEDOR },
  { name: 'Mariana Costa', email: 'cliente@vitrine.com', password: 'Cliente123!', role: UserRole.CLIENTE }
]

async function seed() {
  await AppDataSource.initialize()
  await AppDataSource.runMigrations()
  const users = AppDataSource.getRepository(User)
  const carts = AppDataSource.getRepository(Cart)
  for (const item of credentials) {
    let user = await users.findOneBy({ email: item.email })
    if (!user) user = await users.save(users.create({ name: item.name, email: item.email, passwordHash: await bcrypt.hash(item.password, 10), role: item.role, status: UserStatus.ATIVO }))
    if (item.role === UserRole.CLIENTE && !await carts.findOneBy({ userId: user.id })) await carts.save(carts.create({ userId: user.id }))
  }

  const categoriesRepo = AppDataSource.getRepository(Category)
  const categoryData = [['Jaquetas', 'Jaquetas jeans, couro e modelos leves.'], ['Camisas', 'Camisas sociais, casuais e de linho.'], ['Calças', 'Jeans, alfaiataria e outros modelos.'], ['Casacos', 'Casacos e peças para dias frios.'], ['Vestidos', 'Vestidos curtos, midi e longos.'], ['Acessórios', 'Bolsas, cintos e acessórios.'], ['Calçados', 'Tênis, sapatos e sandálias.'], ['Malhas', 'Suéteres e peças de tricô.']]
  for (const [name, description] of categoryData) if (!await categoriesRepo.findOneBy({ name })) await categoriesRepo.save(categoriesRepo.create({ name, description, active: true }))

  const seller = await users.findOneByOrFail({ email: 'vendedor@vitrine.com' })
  const categories = await categoriesRepo.find()
  const productsRepo = AppDataSource.getRepository(Product)
  if (await productsRepo.count() === 0) {
    const names = ['Jaqueta Jeans Vintage Oversized', 'Camisa de Linho Manga Longa', 'Calça Alfaiataria Reta', 'Trench Coat Lã Batida', 'Vestido Midi Linho Azul', 'Bolsa Couro Clássica', 'Tênis Couro Minimalista', 'Suéter Cashmere Grafite', 'Camiseta Básica Preta', 'Calça Jeans Azul', 'Moletom Cinza', 'Camisa Social Branca']
    const products = names.map((name, index) => productsRepo.create({ name, description: `${name} selecionado pela curadoria Vitrine.`, price: 79.9 + index * 25, stock: index % 4 === 0 ? 1 : 5 + index, minimumStock: 2, size: ['P', 'M', 'G', 'Único'][index % 4], color: ['Preto', 'Azul', 'Off-White'][index % 3], condition: 'Ótimo estado', composition: 'Material informado pelo vendedor', status: ProductStatus.ATIVO, categoryId: categories[index % categories.length].id, sellerId: seller.id }))
    await productsRepo.save(products)
  }

  const ordersRepo = AppDataSource.getRepository(Order)
  if (await ordersRepo.count() === 0) {
    const customer = await users.findOneByOrFail({ email: 'cliente@vitrine.com' })
    const products = await productsRepo.find({ take: 3 })
    const order = await ordersRepo.save(ordersRepo.create({ customerId: customer.id, status: OrderStatus.PAGO, paymentMethod: 'PIX', shipping: 14.9, discount: 0, totalAmount: products[0].price + products[1].price + 14.9, address: 'Rua das Flores, 120, Centro, Fortaleza - CE' }))
    await AppDataSource.getRepository(OrderItem).save([
      { orderId: order.id, productId: products[0].id, quantity: 1, unitPrice: products[0].price },
      { orderId: order.id, productId: products[1].id, quantity: 1, unitPrice: products[1].price }
    ])
  }
  console.log('Seed concluída sem duplicar registros.')
}

seed().catch(error => { console.error('Falha na seed.', error); process.exitCode = 1 }).finally(async () => { if (AppDataSource.isInitialized) await AppDataSource.destroy() })
