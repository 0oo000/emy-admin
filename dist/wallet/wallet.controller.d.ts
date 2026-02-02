import { WalletService } from './wallet.service';
export declare class WalletController {
    private readonly walletService;
    constructor(walletService: WalletService);
    findByUserId(userId: number): Promise<{
        success: boolean;
        data: {
            wallet: any;
        };
    }>;
    createBalanceAdjustment(createDto: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getBalanceAdjustments(page?: number, limit?: number, status?: string): Promise<{
        success: boolean;
        data: {
            adjustments: any[];
            total: number;
            page: number;
            limit: number;
        };
    }>;
    getPendingAdjustments(): Promise<{
        success: boolean;
        data: any[];
    }>;
}
//# sourceMappingURL=wallet.controller.d.ts.map