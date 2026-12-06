# :package: Entrega Final

## :computer: Como executar o projeto

### Pré-requisitos

- Node.js 22 LTS (ou versão recente compatível com `sqlite3`).
- npm.
- Git.

Clone o repositório e acesse sua pasta:

```bash
git clone https://github.com/profBruno-UFC-Qx/QXD0279-vitrine.git
cd QXD0279-vitrine
```

### Backend

Em um terminal, execute:

```bash
cd backend
npm install
```

Copie o arquivo `.env.example` para `.env`. No PowerShell:

```powershell
Copy-Item .env.example .env
```

Defina no `.env` um `JWT_SECRET` exclusivo com pelo menos 32 caracteres. Em seguida, crie o banco, insira os dados iniciais e inicie a API:

```bash
npm run migration:run
npm run seed
npm run dev
```

O backend ficará disponível em `http://localhost:3000`. A documentação Swagger pode ser acessada em `http://localhost:3000/docs`.

### Frontend

Em outro terminal, execute:

```bash
cd frontend
npm install
npm run serve
```

O frontend ficará disponível em `http://localhost:8080`.

### Verificações opcionais

```bash
# Dentro de backend
npm run test:run
npm run build

# Dentro de frontend
npm run lint
npm run build
```

## :key: Credenciais de acesso para teste

As credenciais abaixo são fictícias e criadas pelo comando `npm run seed`:

| Papel | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@vitrine.com` | `Admin123!` |
| Vendedor | `vendedor@vitrine.com` | `Vendedor123!` |
| Cliente | `cliente@vitrine.com` | `Cliente123!` |

Visitantes também podem acessar o catálogo, a pesquisa, os filtros, a paginação, as categorias e os detalhes dos produtos sem autenticação.

## :robot: Uso de ferramentas de Inteligência Artificial

Foi utilizada a ferramenta ChatGPT/Codex durante o desenvolvimento. A IA auxiliou na adaptação das telas para Vue 3 e TypeScript, organização dos componentes, implementação e revisão do backend em camadas, integração entre frontend e API, identificação de erros, elaboração de testes e revisão da documentação.

As sugestões foram analisadas, testadas e ajustadas de acordo com a proposta da Vitrine e com os requisitos da disciplina. A ferramenta não substituiu a validação do funcionamento da aplicação nem as decisões sobre suas regras de negócio.

## :construction: Maiores dificuldades encontradas

- Integrar as telas inicialmente criadas com dados simulados à API REST e manter os dados sincronizados após cadastros, atualizações e exclusões.
- Implementar autenticação JWT, restauração da sessão, logout com revogação do token e permissões diferentes para cliente, vendedor e administrador.
- Modelar com TypeORM os relacionamentos entre usuários, produtos, categorias, carrinhos, pedidos e seus itens.
- Garantir que clientes acessem apenas seus pedidos e carrinho, enquanto vendedores acessem somente produtos e pedidos relacionados às suas vendas.
- Implementar o checkout como uma operação transacional, atualizando pedido, itens, estoque e carrinho de forma consistente.
- Padronizar estados de carregamento, erro, listas vazias, validações e mensagens apresentadas nas diferentes telas.

## :warning: Limitações conhecidas

- O pagamento é uma simulação acadêmica e não está integrado a um gateway financeiro real.
- A recuperação de senha não envia mensagens por um serviço real de e-mail.
- Não existe serviço de upload e armazenamento de imagens; os produtos utilizam a apresentação visual disponível no projeto.
- O SQLite foi escolhido conforme a exigência da disciplina e é adequado à execução local e demonstração acadêmica, não a um ambiente de produção com alta concorrência.
- A aplicação não foi publicada em um ambiente com HTTPS; sua execução prevista para avaliação é local.

<!-- kit:fim-secoes-genericas -->

## :desktop_computer: Tecnologias e frameworks utilizados

**Frontend:**

- Vue 3.
- Composition API com `<script setup>`.
- TypeScript.
- Vue Router.
- Pinia.
- Vue CLI.
- Fetch API para comunicação HTTP.
- HTML e CSS com componentes de arquivo único (`.vue`).

**Backend:**

- Node.js.
- Express 5.
- TypeScript.
- TypeORM.
- SQLite.
- Zod para validação.
- JSON Web Token (`jsonwebtoken`) para autenticação.
- `bcryptjs` para hash das senhas.
- Helmet, CORS e `express-rate-limit` para segurança.
- Vitest e Supertest para testes automatizados.
- OpenAPI, Swagger UI e `zod-to-openapi` para documentação.
- `tsx` para execução em desenvolvimento.

## :shipit: Operações implementadas para cada entidade da aplicação

| Entidade | Criação | Leitura | Atualização | Remoção |
| --- | :---: | :---: | :---: | :---: |
| Usuário | X | X | X | X |
| Categoria | X | X | X | X |
| Produto | X | X | X | X |
| Carrinho | Automática | X | Por meio dos itens | Limpeza dos itens |
| Item do carrinho | X | X | X | X |
| Pedido | X | X | Atualização de status | Cancelamento lógico |
| Item do pedido | Criado no checkout | X | — | — |
| Token revogado | Criado no logout | Consulta interna | — | Expiração pelo tempo do JWT |

Os CRUDs completos de **Categoria** e **Produto** são relacionados: cada produto depende de uma categoria existente e também pertence a um vendedor. Usuários também possuem CRUD administrativo completo.

## :neckbeard: Rotas da API REST utilizadas

Todas as rotas da API utilizam o prefixo `/api/v1`.

| Método HTTP | URL | Finalidade |
| --- | --- | --- |
| GET | `/api/v1/health` | Verificar se a API está disponível |
| POST | `/api/v1/auth/register` | Cadastrar um cliente |
| POST | `/api/v1/auth/login` | Autenticar e obter o JWT |
| GET | `/api/v1/auth/me` | Restaurar/consultar a sessão autenticada |
| POST | `/api/v1/auth/logout` | Revogar o token e encerrar a sessão |
| GET | `/api/v1/users/me` | Consultar o próprio perfil |
| PATCH | `/api/v1/users/me` | Atualizar o próprio perfil |
| PATCH | `/api/v1/users/me/password` | Alterar a própria senha |
| GET | `/api/v1/users` | Listar e filtrar usuários (administrador) |
| POST | `/api/v1/users` | Cadastrar usuário (administrador) |
| GET | `/api/v1/users/:id` | Consultar usuário (administrador) |
| PATCH | `/api/v1/users/:id` | Atualizar usuário, papel ou status |
| DELETE | `/api/v1/users/:id` | Excluir usuário sem dependências |
| GET | `/api/v1/categories` | Listar e filtrar categorias |
| POST | `/api/v1/categories` | Cadastrar categoria (administrador) |
| GET | `/api/v1/categories/:id` | Consultar categoria |
| PATCH | `/api/v1/categories/:id` | Atualizar categoria (administrador) |
| DELETE | `/api/v1/categories/:id` | Excluir categoria sem produtos |
| GET | `/api/v1/products` | Catálogo público paginado, filtrado e ordenado |
| GET | `/api/v1/products/mine` | Listar produtos do vendedor autenticado |
| GET | `/api/v1/products/manage` | Listar todos os produtos para administração |
| POST | `/api/v1/products` | Cadastrar produto |
| GET | `/api/v1/products/:id` | Consultar detalhes de um produto |
| PUT | `/api/v1/products/:id` | Substituir completamente um produto |
| PATCH | `/api/v1/products/:id` | Atualizar parcialmente um produto |
| PATCH | `/api/v1/products/:id/stock` | Atualizar estoque do produto |
| DELETE | `/api/v1/products/:id` | Excluir produto sem pedidos relacionados |
| GET | `/api/v1/cart` | Consultar o carrinho do cliente |
| POST | `/api/v1/cart/items` | Adicionar produto ao carrinho |
| PATCH | `/api/v1/cart/items/:id` | Alterar a quantidade de um item |
| DELETE | `/api/v1/cart/items/:id` | Remover item do carrinho |
| DELETE | `/api/v1/cart/items` | Esvaziar o carrinho |
| GET | `/api/v1/orders` | Listar pedidos permitidos ao usuário autenticado |
| POST | `/api/v1/orders` | Finalizar o carrinho e criar um pedido |
| GET | `/api/v1/orders/:id` | Consultar detalhes de um pedido permitido |
| PATCH | `/api/v1/orders/:id/status` | Atualizar o status de um pedido |
| DELETE | `/api/v1/orders/:id` | Cancelar um pedido próprio quando permitido |

A documentação interativa completa está disponível em `GET /docs`, e o documento OpenAPI em `GET /docs.json`.
