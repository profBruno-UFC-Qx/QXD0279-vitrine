import { Router } from 'express'
import { UserRole } from '../../entities/User'
import { authenticate } from '../../middlewares/authenticate'
import { authorize } from '../../middlewares/authorize'
import { ProductsController } from './products.controller'

const controller = new ProductsController()
export const productsRouter = Router()
productsRouter.get('/', controller.listPublic)
productsRouter.get('/mine', authenticate, authorize(UserRole.VENDEDOR), controller.listMine)
productsRouter.get('/manage', authenticate, authorize(UserRole.ADMINISTRADOR), controller.listManage)
productsRouter.get('/:id', controller.get)
productsRouter.post('/', authenticate, authorize(UserRole.VENDEDOR, UserRole.ADMINISTRADOR), controller.create)
productsRouter.put('/:id', authenticate, authorize(UserRole.ADMINISTRADOR), controller.replace)
productsRouter.patch('/:id', authenticate, authorize(UserRole.ADMINISTRADOR), controller.update)
productsRouter.patch('/:id/stock', authenticate, authorize(UserRole.VENDEDOR, UserRole.ADMINISTRADOR), controller.stock)
productsRouter.delete('/:id', authenticate, authorize(UserRole.ADMINISTRADOR), controller.remove)
