import { Knex } from 'knex';
export declare class DatabaseService {
    private readonly knex;
    constructor(knex: Knex);
    getKnex(): Knex;
    query(sql: string, params?: any[]): Promise<any>;
    transaction<T>(callback: (trx: Knex.Transaction) => Promise<T>): Promise<T>;
}
//# sourceMappingURL=database.service.d.ts.map