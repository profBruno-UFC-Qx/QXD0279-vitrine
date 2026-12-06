import { describe, expect, it, vi } from 'vitest'
import { Product, ProductStatus } from '../src/entities/Product'
import { UserRole } from '../src/entities/User'
import { CategoriesRepository } from '../src/modules/categories/categories.repository'
import { ProductsRepository } from '../src/modules/products/products.repository'
import { ProductsService } from '../src/modules/products/products.service'
import { UsersRepository } from '../src/modules/users/users.repository'

const product = {
  id: 1,
  name: 'Jaqueta',
  description: 'Jaqueta de teste',
  price: 100,
  stock: 5,
  minimumStock: 1,
  image: null,
  size: 'M',
  color: 'Azul',
  condition: 'Ótimo estado',
  composition: 'Algodão',
  status: ProductStatus.ATIVO,
  categoryId: 1,
  sellerId: 10
} as Product

function serviceWithProduct() {
  const repository = {
    findById: vi.fn().mockResolvedValue({ ...product }),
    create: vi.fn().mockImplementation(async value => value),
    save: vi.fn().mockImplementation(async value => value)
  } as unknown as ProductsRepository
  const categories = { findById: vi.fn().mockResolvedValue({ id: 1 }) } as unknown as CategoriesRepository
  const users = { findById: vi.fn().mockResolvedValue({ id: 10, role: UserRole.VENDEDOR }) } as unknown as UsersRepository
  return { service: new ProductsService(repository, categories, users), repository }
}

describe('ProductsService', () => {
  it('cadastra o produto do vendedor usando o próprio usuário como responsável', async () => {
    const { service, repository } = serviceWithProduct()
    await service.create({ name: 'Camisa', description: 'Camisa de teste', price: 80, stock: 2, minimumStock: 1, size: 'M', color: 'Branca', condition: 'Ótimo estado', composition: 'Algodão', categoryId: 1, status: ProductStatus.ATIVO }, { id: 10, role: UserRole.VENDEDOR })
    expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ name: 'Camisa', sellerId: 10 }))
  })

  it('não permite que vendedor edite os dados gerais de um produto', async () => {
    const { service } = serviceWithProduct()
    await expect(service.update(1, { price: 200 }, { id: 10, role: UserRole.VENDEDOR })).rejects.toMatchObject({ status: 403 })
  })

  it('permite que o vendedor proprietário atualize o estoque', async () => {
    const { service, repository } = serviceWithProduct()
    const updated = await service.updateStock(1, 3, 2, { id: 10, role: UserRole.VENDEDOR })
    expect(updated.stock).toBe(3)
    expect(updated.minimumStock).toBe(2)
    expect(repository.save).toHaveBeenCalledOnce()
  })

  it('impede vendedor de alterar estoque pertencente a outro vendedor', async () => {
    const { service } = serviceWithProduct()
    await expect(service.updateStock(1, 3, undefined, { id: 99, role: UserRole.VENDEDOR })).rejects.toMatchObject({ status: 403 })
  })
})
