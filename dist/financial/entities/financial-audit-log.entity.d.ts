import { User } from '../../users/entities/user.entity';
export declare enum FinancialAuditOperationType {
    BALANCE_ADJUSTMENT = "balance_adjustment",
    DISCOUNT_CODE_CREATE = "discount_code_create",
    DISCOUNT_CODE_USE = "discount_code_use",
    REDEMPTION_CODE_CREATE = "redemption_code_create",
    REDEMPTION_CODE_USE = "redemption_code_use",
    REFUND = "refund",
    PAYMENT = "payment"
}
export declare class FinancialAuditLog {
    id: number;
    operation_type: FinancialAuditOperationType;
    entity_type: string;
    entity_id: number;
    user_id: number;
    operator_id: number;
    before_data: any;
    after_data: any;
    changes: any;
    ip_address: string;
    user_agent: string;
    created_at: Date;
    user: User;
    operator: User;
    get operation_display(): string;
    get has_changes(): boolean;
    get formatted_changes(): string;
    get risk_level(): 'low' | 'medium' | 'high';
}
//# sourceMappingURL=financial-audit-log.entity.d.ts.map