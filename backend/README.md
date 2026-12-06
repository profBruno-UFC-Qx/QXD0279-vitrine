# Backend da Vitrine

API REST do marketplace Vitrine, desenvolvida com Node.js, Express 5, TypeScript, TypeORM, SQLite e autenticação JWT.

## Arquitetura

O fluxo principal é `routes → middlewares → controllers → services → repositories → TypeORM → SQLite`.

- `src/config`: leitura e validação das variáveis de ambiente.
- `src/database`: DataSource, migration inicial e seed.
- `src/entities`: entidades e relacionamentos TypeORM.
- `src/modules`: módulos de autenticação, usuários, categorias, produtos, carrinho e pedidos.
- `src/middlewares`: autenticação, autorização, erro global e rota inexistente.
- `src/docs`: schemas OpenAPI e documentação Swagger.
- `src/shared`: erros, validação e DTOs compartilhados.
- `tests`: testes HTTP com Vitest, Supertest e SQLite em memória.

## Instalação e execução

Requisito recomendado: Node.js 22 LTS ou versão mais recente compatível com `sqlite3`.

```bash
cd backend
npm install
```

Copie `.env.example` para `.env` e defina um `JWT_SECRET` exclusivo com pelo menos 32 caracteres.

```bash
npm run migration:run
npm run seed
npm run dev
```

A API será iniciada em `http://localhost:3000`. A documentação interativa estará em `http://localhost:3000/docs` e o documento JSON em `http://localhost:3000/docs.json`.

Para a versão compilada:

```bash
npm run build
npm start
```

## Comandos

| Comando | Finalidade |
|---|---|
| `npm run dev` | Inicia em desenvolvimento com recarga automática |
| `npm run typecheck` | Verifica os tipos sem gerar arquivos |
| `npm run build` | Compila para `dist` |
| `npm start` | Executa a versão compilada |
| `npm run migration:run` | Executa migrations pendentes |
| `npm run migration:revert` | Reverte a última migration |
| `npm run migration:generate -- --name Nome` | Base para gerar uma nova migration |
| `npm run seed` | Insere dados fictícios sem duplicar registros |
| `npm test` | Executa testes em modo interativo |
| `npm run test:run` | Executa toda a suíte uma vez |

## Credenciais da seed

| Papel | E-mail | Senha |
|---|---|---|
| Administrador | `admin@vitrine.com` | `Admin123!` |
| Vendedor | `vendedor@vitrine.com` | `Vendedor123!` |
| Cliente | `cliente@vitrine.com` | `Cliente123!` |

Essas credenciais são exclusivamente fictícias e destinadas ao desenvolvimento e à apresentação acadêmica.

## Principais endpoints

Todos utilizam o prefixo `/api/v1`.

- Autenticação: `/auth/register`, `/auth/login`, `/auth/me`, `/auth/logout`.
- Usuários: `/users`, `/users/:id`, `/users/me`, `/users/me/password`.
- Categorias: `/categories`, `/categories/:id`.
- Produtos: `/products`, `/products/mine`, `/products/manage`, `/products/:id`, `/products/:id/stock`.
- Carrinho: `/cart`, `/cart/items`, `/cart/items/:id`.
- Pedidos: `/orders`, `/orders/:id`, `/orders/:id/status`.

O catálogo e os detalhes de produtos e categorias são públicos. Os endpoints restritos recebem o token no cabeçalho `Authorization: Bearer <token>`.

## Matriz de permissões

| Recurso/operação | Visitante | Cliente | Vendedor | Administrador |
|---|:---:|:---:|:---:|:---:|
| Ver catálogo e categorias | ✓ | ✓ | ✓ | ✓ |
| Criar conta de cliente e fazer login | ✓ | ✓ | ✓ | ✓ |
| Editar o próprio perfil e senha | — | ✓ | ✓ | ✓ |
| Gerenciar o próprio carrinho | — | ✓ | — | — |
| Finalizar compra | — | ✓ | — | — |
| Ver/cancelar os próprios pedidos | — | ✓ | — | todos |
| Ver pedidos com seus produtos e atualizar status | — | — | ✓ | todos |
| Criar, editar e excluir produtos | — | — | — | ✓ |
| Atualizar estoque próprio | — | — | ✓ | todos |
| Excluir produtos | — | — | — | ✓ |
| Gerenciar categorias | — | — | — | ✓ |
| Gerenciar usuários e papéis | — | — | — | ✓ |

As restrições de propriedade são aplicadas nos services e nas consultas dos repositories; não dependem das proteções do frontend.

## Persistência e regras importantes

- A migration cria usuários, categorias, produtos, pedidos, itens de pedido, carrinhos, itens de carrinho e tokens revogados.
- `Produto` depende de `Categoria` e `Usuário/Vendedor`; os itens dependem de seus recursos principais.
- O checkout é transacional: cria pedido e itens, reduz estoque e limpa o carrinho de forma atômica.
- Senhas usam bcrypt e nunca aparecem nas respostas.
- O cadastro público sempre cria `CLIENTE`; somente administrador pode definir ou alterar papéis.
- Cada JWT possui `jti`; o logout o salva em `revoked_tokens` até sua expiração.
- Produtos têm paginação, pesquisa, filtro por categoria/status/vendedor e ordenação no banco.
- Usuários e pedidos também possuem paginação e filtros.

## Integração pendente com o frontend

O frontend ainda mantém alguns dados simulados. A integração deverá ficar concentrada em `src/services/api.ts` e nas stores Pinia:

1. definir a URL base como `http://localhost:3000/api/v1`;
2. substituir o token simulado pelo token retornado em `/auth/login`;
3. restaurar a sessão por `/auth/me`;
4. chamar `/auth/logout` antes de limpar a store;
5. substituir os mocks de produtos, carrinho, pedidos, usuários e categorias pelos endpoints documentados;
6. tratar respostas no formato `{ data, meta }` e erros no formato `{ error }`.

Não foi necessário alterar componentes ou estilos do frontend para criar o backend.

## Testes

Os testes usam um SQLite separado em memória e recriam a estrutura pelas migrations. Eles verificam autenticação, validação, duplicidade, ausência/expiração/revogação do JWT, papéis, propriedade, paginação, filtro, ordenação, carrinho, checkout, estoque, pedidos do vendedor e documentação OpenAPI.

## Sugestão de commits manuais

1. `feat: configurar Express TypeScript e TypeORM`
2. `feat: adicionar entidades migrations e seed`
3. `feat: implementar autenticação JWT e autorização por papéis`
4. `feat: implementar CRUDs de usuários categorias e produtos`
5. `feat: implementar carrinho checkout e pedidos`
6. `test: adicionar testes integrados da API`
7. `docs: adicionar Swagger e instruções do backend`

Não faça todos esses itens em um único commit, conforme as regras da disciplina.
