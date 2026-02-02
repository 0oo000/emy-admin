import { DatabaseService } from '../database/database.service';
export declare class WalletService {
    private readonly databaseService;
    constructor(databaseService: DatabaseService);
    findByUserId(userId: number): Promise<any>;
    createBalanceAdjustment(createDto: any): Promise<any>;
    getBalanceAdjustments(params: {
        page: number;
        limit: number;
        status?: string;
    }): Promise<{
        adjustments: any[];
        total: number;
        page: number;
        limit: number;
    }>;
    getPendingAdjustments(): Promise<any[]>;
}
//# sourceMappingURL=wallet.service.d.ts.map