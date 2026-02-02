import { BalanceAdjustmentsService, CreateBalanceAdjustmentDto, ApproveBalanceAdjustmentDto, BalanceAdjustmentQueryDto } from '../services/balance-adjustments.service';
export declare class BalanceAdjustmentsController {
    private readonly balanceAdjustmentsService;
    constructor(balanceAdjustmentsService: BalanceAdjustmentsService);
    create(createDto: CreateBalanceAdjustmentDto, req: any): Promise<import("../entities/balance-adjustment.entity").BalanceAdjustment>;
    findAll(query: BalanceAdjustmentQueryDto): Promise<{
        adjustments: import("../entities/balance-adjustment.entity").BalanceAdjustment[];
        total: number;
        page: number;
        limit: number;
    }>;
    getPendingApprovals(): Promise<import("../entities/balance-adjustment.entity").BalanceAdjustment[]>;
    getStatistics(): Promise<any>;
    getUserHistory(userId: number, limit?: number): Promise<import("../entities/balance-adjustment.entity").BalanceAdjustment[]>;
    findOne(id: number): Promise<import("../entities/balance-adjustment.entity").BalanceAdjustment>;
    validateAdjustment(createDto: CreateBalanceAdjustmentDto): Promise<{
        valid: boolean;
        message?: string;
        requires_approval?: boolean;
    }>;
    approve(id: number, approveDto: ApproveBalanceAdjustmentDto, req: any): Promise<import("../entities/balance-adjustment.entity").BalanceAdjustment>;
}
//# sourceMappingURL=balance-adjustments.controller.d.ts.map