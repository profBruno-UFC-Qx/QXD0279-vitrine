import { z } from 'zod'
import { ValidationError } from './errors'

export function parse<T extends z.ZodTypeAny>(schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data)
  if (result.success) return result.data as z.output<T>
  throw new ValidationError('Dados inválidos', result.error.issues.map(issue => ({ field: issue.path.join('.'), message: issue.message })))
}
