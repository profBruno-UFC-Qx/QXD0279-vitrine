import { z } from 'zod'

export const idParamsSchema = z.object({ id: z.coerce.number().int().positive() })
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10)
})
