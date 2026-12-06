import { z } from 'zod'
export const createCategorySchema = z.object({ name: z.string().trim().min(2).max(80), description: z.string().trim().max(500).default(''), active: z.boolean().default(true) })
export const updateCategorySchema = createCategorySchema.partial().refine(v => Object.keys(v).length > 0, 'Informe pelo menos um campo')
export const categoriesQuerySchema = z.object({ search: z.string().trim().optional(), active: z.enum(['true', 'false']).transform(v => v === 'true').optional() })
export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
