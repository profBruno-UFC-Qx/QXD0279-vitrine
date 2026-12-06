import { Router } from 'express'
import { UserRole } from '../../entities/User'
import { authenticate } from '../../middlewares/authenticate'
import { authorize } from '../../middlewares/authorize'
import { UsersController } from './users.controller'

const controller = new UsersController()
export const usersRouter = Router()
usersRouter.use(authenticate)
usersRouter.get('/me', controller.me)
usersRouter.patch('/me', controller.updateMe)
usersRouter.patch('/me/password', controller.password)
usersRouter.use(authorize(UserRole.ADMINISTRADOR))
usersRouter.get('/', controller.list)
usersRouter.post('/', controller.create)
usersRouter.get('/:id', controller.get)
usersRouter.patch('/:id', controller.update)
usersRouter.delete('/:id', controller.remove)
