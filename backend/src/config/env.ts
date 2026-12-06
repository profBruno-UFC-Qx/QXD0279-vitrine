import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_PATH: z.string().min(1).default('./database.sqlite'),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.coerce.number().int().positive().default(3600),
  FRONTEND_URL: z.string().url().default('http://localhost:8080')
})

const result = envSchema.safeParse(process.env)
if (!result.success) {
  throw new Error(`Variáveis de ambiente inválidas: ${result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join(', ')}`)
}

export const env = result.data
