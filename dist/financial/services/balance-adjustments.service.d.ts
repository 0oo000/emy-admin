import { Repository } from 'typeorm';
import { BalanceAdjustment, BalanceAdjustmentType, BalanceAdjustmentReason, BalanceAdjustmentReferenceType, BalanceAdjustmentApprovalStatus } from '../entities/balance-adjustment.entity';
import { FinancialAuditService } from './financial-audit.service';
export interface CreateBalanceAdjustmentDto {
    user_id: number;
    type: BalanceAdjustmentType;
    amount: number;
    reason: BalanceAdjustmentReason;
    description?: string;
    reference_type?: BalanceAdjustmentReferenceType;
    reference_id?: number;
    operator_id: number;
}
export interface ApproveBalanceAdjustmentDto {
    approval_status: BalanceAdjustmentApprovalStatus;
    approval_note?: string;
    approved_by: number;
}
export interface BalanceAdjustmentQueryDto {
    user_id?: number;
    type?: BalanceAdjustmentType;
    reason?: BalanceAdjustmentReason;
    approval_status?: BalanceAdjustmentApprovalStatus;
    operator_id?: number;
    start_date?: Date;
    end_date?: Date;
    page?: number;
    limit?: number;
}
export declare class BalanceAdjustmentsService {
    private balanceAdjustmentRepository;
    private financialAuditService;
    constructor(balanceAdjustmentRepository: Repository<BalanceAdjustment>, financialAuditService: FinancialAuditService);
    create(createDto: CreateBalanceAdjustmentDto): Promise<BalanceAdjustment>;
    findAll(query?: BalanceAdjustmentQueryDto): Promise<{
        adjustments: BalanceAdjustment[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(id: number): Promise<BalanceAdjustment>;
    approve(id: number, approveDto: ApproveBalanceAdjustmentDto): Promise<BalanceAdjustment>;
    getPendingApprovals(): Promise<BalanceAdjustment[]>;
    getStatistics(): Promise<any>;
    getUserAdjustmentHistory(user_id: number, limit?: number): Promise<BalanceAdjustment[]>;
    private requiresApproval;
    private getUserBalance;
    private executeAdjustment;
    validateAdjustment(createDto: CreateBalanceAdjustmentDto): Promise<{
        valid: boolean;
        message?: string;
        requires_approval?: boolean;
    }>;
}
//# sourceMappingURL=balance-adjustments.service.d.ts.map