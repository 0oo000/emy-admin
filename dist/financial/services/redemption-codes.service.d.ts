import { Repository } from 'typeorm';
import { RedemptionCode, RedemptionCodeType, RedemptionCodeStatus } from '../entities/redemption-code.entity';
import { RedemptionCodeBatch } from '../entities/redemption-code-batch.entity';
import { FinancialAuditService } from './financial-audit.service';
export interface CreateRedemptionCodeBatchDto {
    name: string;
    description?: string;
    type: RedemptionCodeType;
    value?: number;
    plan_id?: number;
    custom_config?: any;
    count: number;
    expires_at?: Date;
    created_by: number;
}
export interface UseRedemptionCodeDto {
    code: string;
    user_id: number;
}
export interface RedemptionCodeQueryDto {
    batch_id?: string;
    type?: RedemptionCodeType;
    status?: RedemptionCodeStatus;
    search?: string;
    page?: number;
    limit?: number;
}
export declare class RedemptionCodesService {
    private redemptionCodeRepository;
    private redemptionCodeBatchRepository;
    private financialAuditService;
    constructor(redemptionCodeRepository: Repository<RedemptionCode>, redemptionCodeBatchRepository: Repository<RedemptionCodeBatch>, financialAuditService: FinancialAuditService);
    createBatch(createDto: CreateRedemptionCodeBatchDto): Promise<{
        batch: RedemptionCodeBatch;
        codes: RedemptionCode[];
    }>;
    findAllBatches(query?: any): Promise<{
        batches: RedemptionCodeBatch[];
        total: number;
        page: number;
        limit: number;
    }>;
    findAllCodes(query?: RedemptionCodeQueryDto): Promise<{
        codes: RedemptionCode[];
        total: number;
        page: number;
        limit: number;
    }>;
    findByCode(code: string): Promise<RedemptionCode>;
    use(useDto: UseRedemptionCodeDto): Promise<{
        code: RedemptionCode;
        result: any;
    }>;
    validateCode(code: string): Promise<{
        valid: boolean;
        message?: string;
        code_info?: RedemptionCode;
    }>;
    getStatistics(): Promise<any>;
    private generateBatchId;
    private generateRedemptionCode;
    private executeRedemption;
}
//# sourceMappingURL=redemption-codes.service.d.ts.map