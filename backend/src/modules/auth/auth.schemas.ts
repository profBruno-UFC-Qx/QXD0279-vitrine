import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().trim().min(3).max(120),
  email: z.string().trim().email().max(180).transform(v => v.toLowerCase()),
  password: z.string().min(8).max(72).regex(/[A-Z]/, 'Inclua uma letra maiúscula').regex(/[a-z]/, 'Inclua uma letra minúscula').regex(/\d/, 'Inclua um número')
})
export const loginSchema = z.object({ email: z.string().trim().email().transform(v => v.toLowerCase()), password: z.string().min(1).max(72) })
export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
