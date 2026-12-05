import { Router } from 'express'
import { UserRole } from '../../entities/User'
import { authenticate } from '../../middlewares/authenticate'
import { authorize } from '../../middlewares/authorize'
import { OrdersController } from './orders.controller'

const controller = new OrdersController()
export const ordersRouter = Router()
ordersRouter.use(authenticate)
ordersRouter.get('/', controller.list)
ordersRouter.post('/', authorize(UserRole.CLIENTE), controller.checkout)
ordersRouter.get('/:id', controller.get)
ordersRouter.patch('/:id/status', authorize(UserRole.VENDEDOR, UserRole.ADMINISTRADOR), controller.status)
ordersRouter.delete('/:id', authorize(UserRole.CLIENTE), controller.cancel)
