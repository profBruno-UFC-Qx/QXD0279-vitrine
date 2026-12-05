import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { authenticate } from '../../middlewares/authenticate'
import { AuthController } from './auth.controller'

const controller = new AuthController()
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, handler: (_req, res) => { res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Muitas tentativas de login. Tente novamente mais tarde.' } }) } })
export const authRouter = Router()
authRouter.post('/register', controller.register)
authRouter.post('/login', loginLimiter, controller.login)
authRouter.get('/me', authenticate, controller.me)
authRouter.post('/logout', authenticate, controller.logout)
