import { DatabaseService } from '../database/database.service';
export declare class OrdersService {
    private readonly databaseService;
    constructor(databaseService: DatabaseService);
    findAll(): Promise<any[]>;
    findOne(id: number): Promise<any>;
}
//# sourceMappingURL=orders.service.d.ts.map