export interface ErrorDetail { field?: string; message: string }

export class AppError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: ErrorDetail[]) {
    super(message)
    this.name = this.constructor.name
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Dados inválidos', details?: ErrorDetail[]) { super(400, 'VALIDATION_ERROR', message, details) }
}
export class UnauthorizedError extends AppError {
  constructor(message = 'Autenticação necessária') { super(401, 'UNAUTHORIZED', message) }
}
export class ForbiddenError extends AppError {
  constructor(message = 'Sem permissão para realizar esta operação') { super(403, 'FORBIDDEN', message) }
}
export class NotFoundError extends AppError {
  constructor(message = 'Recurso não encontrado') { super(404, 'NOT_FOUND', message) }
}
export class ConflictError extends AppError {
  constructor(message = 'Conflito com o estado atual do recurso') { super(409, 'CONFLICT', message) }
}
