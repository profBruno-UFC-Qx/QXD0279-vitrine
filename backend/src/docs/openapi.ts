import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi'
import { registry } from './registry'

const generated = new OpenApiGeneratorV3(registry.definitions).generateDocument({
  openapi: '3.0.3',
  info: {
    title: 'Vitrine API',
    version: '1.0.0',
    description: 'API REST do marketplace acadêmico Vitrine. Use o token retornado pelo login no botão Authorize.'
  },
  servers: [{ url: 'http://localhost:3000/api/v1' }]
})

const secured = [{ bearerAuth: [] }]
const id = { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }
const page = { name: 'page', in: 'query', schema: { type: 'integer', default: 1, minimum: 1 } }
const limit = { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 50 } }
const body = (schema: string) => ({ required: true, content: { 'application/json': { schema: { $ref: `#/components/schemas/${schema}` } } } })
const response = (description: string) => ({ description })

export const openApiDocument = {
  ...generated,
  tags: [
    { name: 'Health' }, { name: 'Auth' }, { name: 'Usuários' }, { name: 'Categorias' },
    { name: 'Produtos' }, { name: 'Carrinho' }, { name: 'Pedidos' }
  ],
  paths: {
    '/health': { get: { tags: ['Health'], summary: 'Verifica a disponibilidade da API', responses: { 200: response('API disponível') } } },
    '/auth/register': { post: { tags: ['Auth'], summary: 'Cadastra um cliente', requestBody: body('RegisterInput'), responses: { 201: response('Cliente criado'), 400: response('Dados inválidos'), 409: response('E-mail já cadastrado') } } },
    '/auth/login': { post: { tags: ['Auth'], summary: 'Autentica um usuário', requestBody: body('LoginInput'), responses: { 200: response('Token JWT e usuário'), 401: response('Credenciais inválidas'), 429: response('Limite de tentativas excedido') } } },
    '/auth/me': { get: { tags: ['Auth'], security: secured, summary: 'Recupera o usuário do JWT', responses: { 200: response('Usuário autenticado'), 401: response('Token inválido, expirado ou revogado') } } },
    '/auth/logout': { post: { tags: ['Auth'], security: secured, summary: 'Revoga o JWT atual', responses: { 204: response('Logout concluído'), 401: response('Não autenticado') } } },

    '/users/me': {
      get: { tags: ['Usuários'], security: secured, summary: 'Consulta o próprio perfil', responses: { 200: response('Perfil') } },
      patch: { tags: ['Usuários'], security: secured, summary: 'Atualiza o próprio perfil', requestBody: body('ProfileUpdateInput'), responses: { 200: response('Perfil atualizado'), 409: response('E-mail já utilizado') } }
    },
    '/users/me/password': { patch: { tags: ['Usuários'], security: secured, summary: 'Altera a própria senha', requestBody: body('PasswordChangeInput'), responses: { 204: response('Senha alterada'), 401: response('Senha atual incorreta') } } },
    '/users': {
      get: { tags: ['Usuários'], security: secured, summary: 'Lista usuários (administrador)', parameters: [page, limit, { name: 'search', in: 'query', schema: { type: 'string' } }, { name: 'role', in: 'query', schema: { enum: ['CLIENTE', 'VENDEDOR', 'ADMINISTRADOR'] } }, { name: 'status', in: 'query', schema: { enum: ['ATIVO', 'BLOQUEADO'] } }], responses: { 200: response('Lista paginada'), 403: response('Apenas administrador') } },
      post: { tags: ['Usuários'], security: secured, summary: 'Cria usuário com papel definido (administrador)', requestBody: body('UserInput'), responses: { 201: response('Usuário criado'), 403: response('Apenas administrador'), 409: response('E-mail duplicado') } }
    },
    '/users/{id}': {
      get: { tags: ['Usuários'], security: secured, summary: 'Consulta usuário (administrador)', parameters: [id], responses: { 200: response('Usuário'), 404: response('Não encontrado') } },
      patch: { tags: ['Usuários'], security: secured, summary: 'Atualiza usuário, papel ou status (administrador)', parameters: [id], requestBody: body('UserUpdateInput'), responses: { 200: response('Usuário atualizado'), 403: response('Apenas administrador') } },
      delete: { tags: ['Usuários'], security: secured, summary: 'Exclui usuário sem dependências (administrador)', parameters: [id], responses: { 204: response('Usuário excluído'), 409: response('Usuário possui produtos ou pedidos') } }
    },

    '/categories': {
      get: { tags: ['Categorias'], summary: 'Lista categorias públicas', parameters: [{ name: 'search', in: 'query', schema: { type: 'string' } }, { name: 'active', in: 'query', schema: { type: 'boolean' } }], responses: { 200: response('Categorias') } },
      post: { tags: ['Categorias'], security: secured, summary: 'Cria categoria (administrador)', requestBody: body('CategoryInput'), responses: { 201: response('Categoria criada'), 409: response('Nome duplicado') } }
    },
    '/categories/{id}': {
      get: { tags: ['Categorias'], summary: 'Consulta uma categoria', parameters: [id], responses: { 200: response('Categoria'), 404: response('Não encontrada') } },
      patch: { tags: ['Categorias'], security: secured, summary: 'Atualiza categoria (administrador)', parameters: [id], requestBody: body('CategoryUpdateInput'), responses: { 200: response('Categoria atualizada') } },
      delete: { tags: ['Categorias'], security: secured, summary: 'Exclui categoria sem produtos (administrador)', parameters: [id], responses: { 204: response('Categoria excluída'), 409: response('Categoria possui produtos') } }
    },

    '/products': {
      get: { tags: ['Produtos'], summary: 'Catálogo público paginado, filtrado e ordenado', parameters: [page, limit, { name: 'search', in: 'query', schema: { type: 'string' } }, { name: 'categoryId', in: 'query', schema: { type: 'integer' } }, { name: 'sort', in: 'query', schema: { enum: ['name', 'price', 'createdAt'], default: 'createdAt' } }, { name: 'order', in: 'query', schema: { enum: ['asc', 'desc'], default: 'desc' } }], responses: { 200: response('Página de produtos ativos') } },
      post: { tags: ['Produtos'], security: secured, summary: 'Cria produto (administrador)', requestBody: body('ProductInput'), responses: { 201: response('Produto criado'), 403: response('Apenas administrador') } }
    },
    '/products/mine': { get: { tags: ['Produtos'], security: secured, summary: 'Lista produtos do vendedor autenticado', parameters: [page, limit], responses: { 200: response('Produtos próprios'), 403: response('Apenas vendedor') } } },
    '/products/manage': { get: { tags: ['Produtos'], security: secured, summary: 'Lista todos os produtos, inclusive pausados (administrador)', parameters: [page, limit, { name: 'search', in: 'query', schema: { type: 'string' } }, { name: 'status', in: 'query', schema: { enum: ['ATIVO', 'PAUSADO'] } }], responses: { 200: response('Página de produtos'), 403: response('Apenas administrador') } } },
    '/products/{id}': {
      get: { tags: ['Produtos'], summary: 'Detalha produto', parameters: [id], responses: { 200: response('Produto'), 404: response('Não encontrado') } },
      put: { tags: ['Produtos'], security: secured, summary: 'Substitui produto por completo (administrador)', parameters: [id], requestBody: body('ProductInput'), responses: { 200: response('Produto substituído'), 403: response('Apenas administrador') } },
      patch: { tags: ['Produtos'], security: secured, summary: 'Atualiza parcialmente um produto (administrador)', parameters: [id], requestBody: body('ProductUpdateInput'), responses: { 200: response('Produto atualizado'), 403: response('Apenas administrador') } },
      delete: { tags: ['Produtos'], security: secured, summary: 'Exclui produto (administrador)', parameters: [id], responses: { 204: response('Produto excluído'), 409: response('Produto pertence a pedido') } }
    },
    '/products/{id}/stock': { patch: { tags: ['Produtos'], security: secured, summary: 'Atualiza estoque (proprietário ou administrador)', parameters: [id], requestBody: body('StockUpdateInput'), responses: { 200: response('Estoque atualizado'), 403: response('Não é proprietário') } } },

    '/cart': { get: { tags: ['Carrinho'], security: secured, summary: 'Consulta carrinho do cliente', responses: { 200: response('Carrinho'), 403: response('Apenas cliente') } } },
    '/cart/items': {
      post: { tags: ['Carrinho'], security: secured, summary: 'Adiciona produto ao carrinho', requestBody: body('CartItemInput'), responses: { 201: response('Item adicionado'), 409: response('Estoque insuficiente') } },
      delete: { tags: ['Carrinho'], security: secured, summary: 'Esvazia o carrinho', responses: { 204: response('Carrinho esvaziado') } }
    },
    '/cart/items/{id}': {
      patch: { tags: ['Carrinho'], security: secured, summary: 'Altera quantidade de item próprio', parameters: [id], requestBody: body('CartItemUpdateInput'), responses: { 200: response('Quantidade atualizada'), 403: response('Item de outro cliente') } },
      delete: { tags: ['Carrinho'], security: secured, summary: 'Remove item próprio', parameters: [id], responses: { 204: response('Item removido'), 403: response('Item de outro cliente') } }
    },

    '/orders': {
      get: { tags: ['Pedidos'], security: secured, summary: 'Lista pedidos conforme papel e propriedade', parameters: [page, limit, { name: 'status', in: 'query', schema: { enum: ['NOVO', 'PAGO', 'EM_PREPARACAO', 'ENVIADO', 'ENTREGUE', 'CANCELADO'] } }], responses: { 200: response('Pedidos permitidos') } },
      post: { tags: ['Pedidos'], security: secured, summary: 'Finaliza o carrinho do cliente em uma transação', requestBody: body('CheckoutInput'), responses: { 201: response('Pedido criado'), 409: response('Carrinho vazio ou estoque insuficiente') } }
    },
    '/orders/{id}': {
      get: { tags: ['Pedidos'], security: secured, summary: 'Consulta pedido permitido ao papel/proprietário', parameters: [id], responses: { 200: response('Pedido'), 403: response('Pedido de outro usuário'), 404: response('Não encontrado') } },
      delete: { tags: ['Pedidos'], security: secured, summary: 'Cancela pedido próprio ainda cancelável', parameters: [id], responses: { 200: response('Pedido cancelado'), 409: response('Status não permite cancelamento') } }
    },
    '/orders/{id}/status': { patch: { tags: ['Pedidos'], security: secured, summary: 'Atualiza o fluxo do pedido (vendedor ou administrador)', parameters: [id], requestBody: body('OrderStatusInput'), responses: { 200: response('Status atualizado'), 409: response('Transição inválida') } } }
  }
}
