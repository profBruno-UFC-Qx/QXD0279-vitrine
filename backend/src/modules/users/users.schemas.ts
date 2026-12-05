import { z } from 'zod'
import { UserRole, UserStatus } from '../../entities/User'
import { paginationSchema } from '../../shared/schemas'

export const updateProfileSchema = z.object({ name: z.string().trim().min(3).max(120).optional(), email: z.string().trim().email().max(180).transform(v => v.toLowerCase()).optional() }).refine(v => Object.keys(v).length > 0, 'Informe pelo menos um campo')
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1).max(72), newPassword: z.string().min(8).max(72) })
export const createUserSchema = z.object({ name: z.string().trim().min(3).max(120), email: z.string().trim().email().transform(v => v.toLowerCase()), password: z.string().min(8).max(72), role: z.nativeEnum(UserRole), status: z.nativeEnum(UserStatus).default(UserStatus.ATIVO) })
export const updateUserSchema = z.object({ name: z.string().trim().min(3).max(120).optional(), email: z.string().trim().email().transform(v => v.toLowerCase()).optional(), role: z.nativeEnum(UserRole).optional(), status: z.nativeEnum(UserStatus).optional() }).refine(v => Object.keys(v).length > 0, 'Informe pelo menos um campo')
export const usersQuerySchema = paginationSchema.extend({ search: z.string().trim().optional(), role: z.nativeEnum(UserRole).optional(), status: z.nativeEnum(UserStatus).optional() })
export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
