import { Injectable, Inject } from '@nestjs/common';
import { Knex } from 'knex';

@Injectable()
export class DatabaseService {
  constructor(@Inject('DATABASE_CONNECTION') private readonly knex: Knex) {}

  getKnex(): Knex {
    return this.knex;
  }

  async query(sql: string, params?: any[]): Promise<any> {
    return this.knex.raw(sql, params || []);
  }

  async transaction<T>(callback: (trx: Knex.Transaction) => Promise<T>): Promise<T> {
    return this.knex.transaction(callback);
  }
}
