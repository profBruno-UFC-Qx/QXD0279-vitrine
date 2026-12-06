import { Router } from 'express'
import { authRouter } from './modules/auth/auth.routes'
import { usersRouter } from './modules/users/users.routes'
import { categoriesRouter } from './modules/categories/categories.routes'
import { productsRouter } from './modules/products/products.routes'
import { cartRouter } from './modules/cart/cart.routes'
import { ordersRouter } from './modules/orders/orders.routes'

export const apiRouter = Router()
apiRouter.get('/health', (_req, res) => { res.json({ data: { status: 'ok', timestamp: new Date().toISOString() } }) })
apiRouter.use('/auth', authRouter)
apiRouter.use('/users', usersRouter)
apiRouter.use('/categories', categoriesRouter)
apiRouter.use('/products', productsRouter)
apiRouter.use('/cart', cartRouter)
apiRouter.use('/orders', ordersRouter)
