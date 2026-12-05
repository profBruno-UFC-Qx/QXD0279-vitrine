import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import swaggerUi from 'swagger-ui-express'
import { env } from './config/env'
import { openApiDocument } from './docs/openapi'
import { errorHandler } from './middlewares/error-handler'
import { notFound } from './middlewares/not-found'
import { apiRouter } from './routes'

export const app = express()
app.disable('x-powered-by')
app.use(helmet({ contentSecurityPolicy: env.NODE_ENV === 'production' ? undefined : false }))
app.use(cors({ origin: env.FRONTEND_URL }))
app.use(express.json({ limit: '1mb' }))
app.get('/docs.json', (_req, res) => res.json(openApiDocument))
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument))
app.use('/api/v1', apiRouter)
app.use(notFound)
app.use(errorHandler)
