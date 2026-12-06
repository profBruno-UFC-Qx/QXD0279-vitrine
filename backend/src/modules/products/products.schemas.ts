import { z } from 'zod'
import { ProductStatus } from '../../entities/Product'
import { paginationSchema } from '../../shared/schemas'

export const createProductSchema = z.object({ name: z.string().trim().min(2).max(160), description: z.string().trim().min(5).max(1000), price: z.coerce.number().positive(), stock: z.coerce.number().int().min(0), minimumStock: z.coerce.number().int().min(0).default(1), image: z.string().url().nullable().optional(), size: z.string().trim().min(1).max(30), color: z.string().trim().min(1).max(50), condition: z.string().trim().min(1).max(60), composition: z.string().trim().min(1).max(120), categoryId: z.coerce.number().int().positive(), sellerId: z.coerce.number().int().positive().optional(), status: z.nativeEnum(ProductStatus).default(ProductStatus.ATIVO) })
export const replaceProductSchema = createProductSchema
export const updateProductSchema = createProductSchema.partial().refine(v => Object.keys(v).length > 0, 'Informe pelo menos um campo')
export const updateStockSchema = z.object({ stock: z.coerce.number().int().min(0), minimumStock: z.coerce.number().int().min(0).optional() })
export const productsQuerySchema = paginationSchema.extend({ search: z.string().trim().optional(), categoryId: z.coerce.number().int().positive().optional(), size: z.string().trim().min(1).max(30).optional(), status: z.nativeEnum(ProductStatus).optional(), sellerId: z.coerce.number().int().positive().optional(), sort: z.enum(['name', 'price', 'createdAt', 'stock']).default('createdAt'), order: z.enum(['ASC', 'DESC', 'asc', 'desc']).transform(v => v.toUpperCase() as 'ASC' | 'DESC').default('DESC') })
export type ProductInput = z.infer<typeof createProductSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>
