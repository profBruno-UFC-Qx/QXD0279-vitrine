import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { randomUUID } from 'node:crypto'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../src/app'
import { env } from '../src/config/env'
import { AppDataSource } from '../src/database/data-source'
import { Cart } from '../src/entities/Cart'
import { Category } from '../src/entities/Category'
import { Product, ProductStatus } from '../src/entities/Product'
import { User, UserRole, UserStatus } from '../src/entities/User'

async function createUser(email: string, role: UserRole, password = 'Senha123!') {
  const repo = AppDataSource.getRepository(User)
  const user = await repo.save(repo.create({
    name: `Usuário ${role}`,
    email,
    passwordHash: await bcrypt.hash(password, 4),
    role,
    status: UserStatus.ATIVO
  }))
  if (role === UserRole.CLIENTE) {
    const carts = AppDataSource.getRepository(Cart)
    await carts.save(carts.create({ userId: user.id }))
  }
  return user
}

async function login(email: string, password = 'Senha123!') {
  const response = await request(app).post('/api/v1/auth/login').send({ email, password })
  expect(response.status).toBe(200)
  return response.body.data.token as string
}

function tokenFor(user: User) {
  return jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: String(user.id), jwtid: randomUUID(), expiresIn: '1h', algorithm: 'HS256'
  })
}

async function createCategory(name = 'Jaquetas') {
  const repo = AppDataSource.getRepository(Category)
  return repo.save(repo.create({ name, description: `${name} de exemplo`, active: true }))
}

async function createProduct(sellerId: number, categoryId: number, overrides: Partial<Product> = {}) {
  const repo = AppDataSource.getRepository(Product)
  return repo.save(repo.create({
    name: 'Jaqueta de teste',
    description: 'Produto usado nos testes automatizados.',
    price: 120,
    stock: 5,
    minimumStock: 1,
    size: 'M',
    color: 'Azul',
    condition: 'Ótimo estado',
    composition: 'Algodão',
    status: ProductStatus.ATIVO,
    sellerId,
    categoryId,
    ...overrides
  }))
}

beforeAll(async () => {
  await AppDataSource.initialize()
})

beforeEach(async () => {
  await AppDataSource.dropDatabase()
  await AppDataSource.runMigrations()
})

afterAll(async () => {
  if (AppDataSource.isInitialized) await AppDataSource.destroy()
})

describe('API Vitrine', () => {
  it('cadastra cliente, rejeita dados inválidos e impede e-mail duplicado', async () => {
    const invalid = await request(app).post('/api/v1/auth/register').send({ name: 'A', email: 'invalido', password: '123' })
    expect(invalid.status).toBe(400)
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR')

    const valid = await request(app).post('/api/v1/auth/register').send({
      name: 'Cliente Teste', email: 'CLIENTE@EXEMPLO.COM', password: 'Cliente123!', role: 'ADMINISTRADOR'
    })
    expect(valid.status).toBe(201)
    expect(valid.headers.location).toBe(`/api/v1/users/${valid.body.data.id}`)
    expect(valid.body.data).toMatchObject({ email: 'cliente@exemplo.com', role: UserRole.CLIENTE })
    expect(valid.body.data).not.toHaveProperty('passwordHash')

    const duplicate = await request(app).post('/api/v1/auth/register').send({
      name: 'Outro Cliente', email: 'cliente@exemplo.com', password: 'Cliente123!'
    })
    expect(duplicate.status).toBe(409)
  })

  it('faz login, consulta a sessão e invalida o JWT no logout', async () => {
    await createUser('cliente@teste.com', UserRole.CLIENTE)
    const wrong = await request(app).post('/api/v1/auth/login').send({ email: 'cliente@teste.com', password: 'errada' })
    expect(wrong.status).toBe(401)
    expect(wrong.body.error.message).toBe('E-mail ou senha inválidos.')

    const token = await login('cliente@teste.com')
    const me = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`)
    expect(me.status).toBe(200)
    expect(me.body.data.email).toBe('cliente@teste.com')
    expect(me.body.data).not.toHaveProperty('passwordHash')

    expect((await request(app).post('/api/v1/auth/logout').set('Authorization', `Bearer ${token}`)).status).toBe(204)
    expect((await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`)).status).toBe(401)
  })

  it('rejeita ausência de token e token expirado', async () => {
    const client = await createUser('expirado@teste.com', UserRole.CLIENTE)
    expect((await request(app).get('/api/v1/cart')).status).toBe(401)
    const expired = jwt.sign({ role: client.role }, env.JWT_SECRET, {
      subject: String(client.id), jwtid: randomUUID(), expiresIn: -1, algorithm: 'HS256'
    })
    expect((await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${expired}`)).status).toBe(401)
  })

  it('lista e filtra o catálogo público com paginação no banco', async () => {
    const seller = await createUser('vendedor@teste.com', UserRole.VENDEDOR)
    const category = await createCategory()
    await Promise.all([
      createProduct(seller.id, category.id, { name: 'Jaqueta Azul' }),
      createProduct(seller.id, category.id, { name: 'Jaqueta Preta' }),
      createProduct(seller.id, category.id, { name: 'Camisa Branca', size: 'G' })
    ])
    const response = await request(app).get('/api/v1/products?page=1&limit=2&search=Jaqueta&sort=name&order=asc')
    expect(response.status).toBe(200)
    expect(response.body.data).toHaveLength(2)
    expect(response.body.meta).toEqual({ page: 1, limit: 2, total: 2, totalPages: 1 })

    const filteredBySize = await request(app).get('/api/v1/products?page=1&limit=8&size=G')
    expect(filteredBySize.status).toBe(200)
    expect(filteredBySize.body.data).toHaveLength(1)
    expect(filteredBySize.body.data[0].name).toBe('Camisa Branca')
  })

  it('aplica papéis e propriedade nos recursos protegidos', async () => {
    const admin = await createUser('admin@teste.com', UserRole.ADMINISTRADOR)
    const seller = await createUser('vendedor@teste.com', UserRole.VENDEDOR)
    const otherSeller = await createUser('outro@teste.com', UserRole.VENDEDOR)
    await createUser('cliente@teste.com', UserRole.CLIENTE)
    const category = await createCategory()
    const product = await createProduct(seller.id, category.id)
    const [adminToken, sellerToken, otherToken, clientToken] = await Promise.all([
      login(admin.email), login(seller.email), login(otherSeller.email), login('cliente@teste.com')
    ])

    expect((await request(app).post('/api/v1/categories').set('Authorization', `Bearer ${clientToken}`).send({ name: 'Malhas', description: '' })).status).toBe(403)
    expect((await request(app).post('/api/v1/categories').set('Authorization', `Bearer ${adminToken}`).send({ name: 'Malhas', description: '' })).status).toBe(201)
    expect((await request(app).patch(`/api/v1/products/${product.id}/stock`).set('Authorization', `Bearer ${otherToken}`).send({ stock: 3 })).status).toBe(403)
    expect((await request(app).patch(`/api/v1/products/${product.id}/stock`).set('Authorization', `Bearer ${sellerToken}`).send({ stock: 3 })).status).toBe(200)
    expect((await request(app).patch(`/api/v1/products/${product.id}`).set('Authorization', `Bearer ${sellerToken}`).send({ price: 130 })).status).toBe(403)
    expect((await request(app).patch(`/api/v1/products/${product.id}`).set('Authorization', `Bearer ${adminToken}`).send({ price: 130 })).status).toBe(200)
    expect((await request(app).get('/api/v1/users').set('Authorization', `Bearer ${clientToken}`)).status).toBe(403)
  })

  it('executa o fluxo de carrinho, checkout e pedido recebido pelo vendedor', async () => {
    const seller = await createUser('vendedor@teste.com', UserRole.VENDEDOR)
    const client = await createUser('cliente@teste.com', UserRole.CLIENTE)
    const otherClient = await createUser('outro-cliente@teste.com', UserRole.CLIENTE)
    const category = await createCategory()
    const product = await createProduct(seller.id, category.id)
    const [sellerToken, clientToken, otherClientToken] = await Promise.all([
      login(seller.email), login(client.email), login(otherClient.email)
    ])

    const added = await request(app).post('/api/v1/cart/items').set('Authorization', `Bearer ${clientToken}`).send({ productId: product.id, quantity: 2 })
    expect(added.status).toBe(201)
    const checkout = await request(app).post('/api/v1/orders').set('Authorization', `Bearer ${clientToken}`).send({
      paymentMethod: 'PIX', shipping: 15, discount: 5, address: 'Rua de Teste, 100, Fortaleza - CE'
    })
    expect(checkout.status).toBe(201)
    expect(checkout.body.data.totalAmount).toBe(250)
    expect((await AppDataSource.getRepository(Product).findOneByOrFail({ id: product.id })).stock).toBe(3)

    const orderId = checkout.body.data.id
    expect((await request(app).get(`/api/v1/orders/${orderId}`).set('Authorization', `Bearer ${otherClientToken}`)).status).toBe(403)
    const received = await request(app).get('/api/v1/orders').set('Authorization', `Bearer ${sellerToken}`)
    expect(received.status).toBe(200)
    expect(received.body.meta.total).toBe(1)
    const updated = await request(app).patch(`/api/v1/orders/${orderId}/status`).set('Authorization', `Bearer ${sellerToken}`).send({ status: 'EM_PREPARACAO' })
    expect(updated.status).toBe(200)
    expect(updated.body.data.status).toBe('EM_PREPARACAO')
  })

  it('impede excluir cliente com pedido aberto e vendedor com pedido recebido', async () => {
    const admin = await createUser('admin-exclusao@teste.com', UserRole.ADMINISTRADOR)
    const seller = await createUser('vendedor-exclusao@teste.com', UserRole.VENDEDOR)
    const client = await createUser('cliente-exclusao@teste.com', UserRole.CLIENTE)
    const category = await createCategory('Categoria para exclusão')
    const product = await createProduct(seller.id, category.id)
    const adminToken = tokenFor(admin)
    const clientToken = tokenFor(client)

    await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ productId: product.id, quantity: 1 })
    await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ paymentMethod: 'PIX', shipping: 0, discount: 0, address: 'Rua de Teste, 100' })

    const productDeletion = await request(app)
      .delete(`/api/v1/products/${product.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
    expect(productDeletion.status).toBe(409)
    expect(productDeletion.body.error.message).toContain('pedidos relacionados')

    const clientDeletion = await request(app)
      .delete(`/api/v1/users/${client.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
    expect(clientDeletion.status).toBe(409)
    expect(clientDeletion.body.error.message).toContain('pedidos em aberto')

    const sellerDeletion = await request(app)
      .delete(`/api/v1/users/${seller.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
    expect(sellerDeletion.status).toBe(409)
    expect(sellerDeletion.body.error.message).toContain('pedidos recebidos')
  })

  it('publica a documentação OpenAPI', async () => {
    const response = await request(app).get('/docs.json')
    expect(response.status).toBe(200)
    expect(response.body.openapi).toMatch(/^3\./)
    expect(response.body.components.securitySchemes.bearerAuth).toBeDefined()
  })
})
