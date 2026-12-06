import { AppDataSource } from './data-source'

AppDataSource.initialize()
  .then(async () => { await AppDataSource.runMigrations(); console.log('Migrations executadas com sucesso.') })
  .catch(error => { console.error('Falha ao executar migrations.', error); process.exitCode = 1 })
  .finally(async () => { if (AppDataSource.isInitialized) await AppDataSource.destroy() })
