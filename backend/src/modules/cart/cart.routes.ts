import { Router } from 'express'
import { UserRole } from '../../entities/User'
import { authenticate } from '../../middlewares/authenticate'
import { authorize } from '../../middlewares/authorize'
import { CartController } from './cart.controller'

const controller = new CartController()
export const cartRouter = Router()
cartRouter.use(authenticate, authorize(UserRole.CLIENTE))
cartRouter.get('/', controller.get)
cartRouter.post('/items', controller.add)
cartRouter.patch('/items/:id', controller.update)
cartRouter.delete('/items/:id', controller.remove)
cartRouter.delete('/items', controller.clear)
