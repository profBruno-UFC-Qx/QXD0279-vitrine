import { z } from 'zod'
import { OrderStatus } from '../../entities/Order'
import { paginationSchema } from '../../shared/schemas'
export const checkoutSchema = z.object({ paymentMethod: z.enum(['PIX', 'CARTAO']), shipping: z.coerce.number().min(0).max(1000), discount: z.coerce.number().min(0).max(10000).default(0), address: z.string().trim().min(10).max(500) })
export const updateOrderStatusSchema = z.object({ status: z.nativeEnum(OrderStatus), trackingCode: z.string().trim().max(100).nullable().optional() })
export const ordersQuerySchema = paginationSchema.extend({ status: z.nativeEnum(OrderStatus).optional() })
