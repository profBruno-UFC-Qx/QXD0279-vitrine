import { Router } from 'express'
import { UserRole } from '../../entities/User'
import { authenticate } from '../../middlewares/authenticate'
import { authorize } from '../../middlewares/authorize'
import { CategoriesController } from './categories.controller'

const controller = new CategoriesController()
export const categoriesRouter = Router()
categoriesRouter.get('/', controller.list)
categoriesRouter.get('/:id', controller.get)
categoriesRouter.post('/', authenticate, authorize(UserRole.ADMINISTRADOR), controller.create)
categoriesRouter.patch('/:id', authenticate, authorize(UserRole.ADMINISTRADOR), controller.update)
categoriesRouter.delete('/:id', authenticate, authorize(UserRole.ADMINISTRADOR), controller.remove)
