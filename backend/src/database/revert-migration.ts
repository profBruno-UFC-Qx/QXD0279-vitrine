import { AppDataSource } from './data-source'

AppDataSource.initialize()
  .then(async () => { await AppDataSource.undoLastMigration(); console.log('Última migration revertida.') })
  .catch(error => { console.error('Falha ao reverter migration.', error); process.exitCode = 1 })
  .finally(async () => { if (AppDataSource.isInitialized) await AppDataSource.destroy() })
