import { app } from './app'
import { env } from './config/env'
import { AppDataSource } from './database/data-source'

async function start() {
  await AppDataSource.initialize()
  await AppDataSource.runMigrations()
  app.listen(env.PORT, () => console.log(`Vitrine API disponível em http://localhost:${env.PORT}/api/v1`))
}
start().catch(error => { console.error('Falha ao iniciar o backend.', error); process.exit(1) })
