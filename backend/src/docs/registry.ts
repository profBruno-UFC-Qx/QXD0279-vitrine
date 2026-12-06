import { extendZodWithOpenApi, OpenAPIRegistry } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'
import { loginSchema, registerSchema } from '../modules/auth/auth.schemas'
import { addCartItemSchema, updateCartItemSchema } from '../modules/cart/cart.schemas'
import { createCategorySchema, updateCategorySchema } from '../modules/categories/categories.schemas'
import { checkoutSchema, updateOrderStatusSchema } from '../modules/orders/orders.schemas'
import { createProductSchema, updateProductSchema, updateStockSchema } from '../modules/products/products.schemas'
import { changePasswordSchema, createUserSchema, updateProfileSchema, updateUserSchema } from '../modules/users/users.schemas'

extendZodWithOpenApi(z)

export const registry = new OpenAPIRegistry()
registry.register('RegisterInput', registerSchema)
registry.register('LoginInput', loginSchema)
registry.register('CategoryInput', createCategorySchema)
registry.register('CategoryUpdateInput', updateCategorySchema)
registry.register('ProductInput', createProductSchema)
registry.register('ProductUpdateInput', updateProductSchema)
registry.register('StockUpdateInput', updateStockSchema)
registry.register('CartItemInput', addCartItemSchema)
registry.register('CartItemUpdateInput', updateCartItemSchema)
registry.register('CheckoutInput', checkoutSchema)
registry.register('OrderStatusInput', updateOrderStatusSchema)
registry.register('UserInput', createUserSchema)
registry.register('UserUpdateInput', updateUserSchema)
registry.register('ProfileUpdateInput', updateProfileSchema)
registry.register('PasswordChangeInput', changePasswordSchema)
registry.register('ErrorResponse', z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(z.object({ field: z.string(), message: z.string() })).optional()
  })
}))
registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http', scheme: 'bearer', bearerFormat: 'JWT'
})
