import { LessThan } from 'typeorm'
import { AppDataSource } from '../../database/data-source'
import { RevokedToken } from '../../entities/RevokedToken'

export class AuthRepository {
  private get repo() { return AppDataSource.getRepository(RevokedToken) }
  async revoke(jti: string, expiresAt: Date) { await this.repo.upsert({ jti, expiresAt }, ['jti']) }
  async isRevoked(jti: string) { return Boolean(await this.repo.findOneBy({ jti })) }
  async deleteExpired() { await this.repo.delete({ expiresAt: LessThan(new Date()) }) }
}
