import { User } from '../../users/entities/user.entity';
export declare enum BalanceAdjustmentType {
    INCREASE = "increase",
    DECREASE = "decrease"
}
export declare enum BalanceAdjustmentReason {
    ADMIN_ADJUSTMENT = "admin_adjustment",
    REFUND = "refund",
    COMPENSATION = "compensation",
    PENALTY = "penalty",
    SYSTEM_CORRECTION = "system_correction",
    OTHER = "other"
}
export declare enum BalanceAdjustmentReferenceType {
    ORDER = "order",
    TICKET = "ticket",
    MANUAL = "manual",
    SYSTEM = "system"
}
export declare enum BalanceAdjustmentApprovalStatus {
    PENDING = "pending",
    APPROVED = "approved",
    REJECTED = "rejected"
}
export declare class BalanceAdjustment {
    id: number;
    user_id: number;
    type: BalanceAdjustmentType;
    amount: number;
    before_balance: number;
    after_balance: number;
    reason: BalanceAdjustmentReason;
    description: string;
    reference_type: BalanceAdjustmentReferenceType;
    reference_id: number;
    operator_id: number;
    approval_status: BalanceAdjustmentApprovalStatus;
    approved_by: number;
    approved_at: Date;
    approval_note: string;
    created_at: Date;
    updated_at: Date;
    user: User;
    operator: User;
    approver: User;
    get is_pending(): boolean;
    get is_approved(): boolean;
    get is_rejected(): boolean;
    get adjustment_display(): string;
    get reason_display(): string;
    get status_display(): string;
    get requires_approval(): boolean;
}
//# sourceMappingURL=balance-adjustment.entity.d.ts.map