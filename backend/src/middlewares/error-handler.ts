import type { ErrorRequestHandler } from 'express'
import { AppError } from '../shared/errors'

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({ error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) } })
    return
  }
  console.error(error)
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Erro interno inesperado' } })
}
