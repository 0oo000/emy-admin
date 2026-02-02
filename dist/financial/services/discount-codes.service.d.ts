import { Repository } from 'typeorm';
import { DiscountCode, DiscountCodeStatus, DiscountCodeType } from '../entities/discount-code.entity';
import { DiscountCodeUsage } from '../entities/discount-code-usage.entity';
import { FinancialAuditService } from './financial-audit.service';
export interface CreateDiscountCodeDto {
    code: string;
    name: string;
    description?: string;
    type: DiscountCodeType;
    value: number;
    min_amount?: number;
    max_discount?: number;
    usage_limit?: number;
    user_limit?: number;
    start_date: Date;
    end_date: Date;
    applicable_plans?: number[];
    applicable_user_levels?: string[];
    created_by: number;
}
export interface UpdateDiscountCodeDto {
    name?: string;
    description?: string;
    value?: number;
    min_amount?: number;
    max_discount?: number;
    usage_limit?: number;
    user_limit?: number;
    start_date?: Date;
    end_date?: Date;
    applicable_plans?: number[];
    applicable_user_levels?: string[];
    status?: DiscountCodeStatus;
}
export interface UseDiscountCodeDto {
    code: string;
    user_id: number;
    original_amount: number;
    order_id?: number;
}
export interface DiscountCodeQueryDto {
    status?: DiscountCodeStatus;
    type?: DiscountCodeType;
    search?: string;
    start_date?: Date;
    end_date?: Date;
    created_by?: number;
    page?: number;
    limit?: number;
}
export declare class DiscountCodesService {
    private discountCodeRepository;
    private discountCodeUsageRepository;
    private financialAuditService;
    constructor(discountCodeRepository: Repository<DiscountCode>, discountCodeUsageRepository: Repository<DiscountCodeUsage>, financialAuditService: FinancialAuditService);
    create(createDto: CreateDiscountCodeDto): Promise<DiscountCode>;
    findAll(query?: DiscountCodeQueryDto): Promise<{
        codes: DiscountCode[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(id: number): Promise<DiscountCode>;
    findByCode(code: string): Promise<DiscountCode>;
    update(id: number, updateDto: UpdateDiscountCodeDto, operator_id: number): Promise<DiscountCode>;
    use(useDto: UseDiscountCodeDto): Promise<{
        usage: DiscountCodeUsage;
        discount_amount: number;
        final_amount: number;
    }>;
    delete(id: number, operator_id: number): Promise<void>;
    validateCode(code: string, user_id: number, amount: number): Promise<{
        valid: boolean;
        message?: string;
        discount_amount?: number;
        final_amount?: number;
    }>;
    getStatistics(): Promise<any>;
    private getChanges;
}
//# sourceMappingURL=discount-codes.service.d.ts.map