import { User } from '../../users/entities/user.entity';
export declare enum RedemptionCodeType {
    BALANCE = "balance",
    PLAN = "plan",
    DAYS = "days",
    CUSTOM = "custom"
}
export declare enum RedemptionCodeStatus {
    UNUSED = "unused",
    USED = "used",
    EXPIRED = "expired",
    DISABLED = "disabled"
}
export declare class RedemptionCode {
    id: number;
    code: string;
    batch_id: string;
    type: RedemptionCodeType;
    value: number;
    plan_id: number;
    custom_config: any;
    status: RedemptionCodeStatus;
    used_by: number;
    used_at: Date;
    expires_at: Date;
    created_by: number;
    created_at: Date;
    updated_at: Date;
    user: User;
    creator: User;
    get is_expired(): boolean;
    get is_available(): boolean;
    get display_value(): string;
    get time_until_expiry(): string | null;
}
//# sourceMappingURL=redemption-code.entity.d.ts.map