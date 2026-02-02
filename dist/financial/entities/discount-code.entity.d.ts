import { User } from '../../users/entities/user.entity';
import { DiscountCodeUsage } from './discount-code-usage.entity';
export declare enum DiscountCodeType {
    PERCENTAGE = "percentage",
    FIXED_AMOUNT = "fixed_amount",
    FREE_TRIAL = "free_trial"
}
export declare enum DiscountCodeStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    EXPIRED = "expired"
}
export declare class DiscountCode {
    id: number;
    code: string;
    name: string;
    description: string;
    type: DiscountCodeType;
    value: number;
    min_amount: number;
    max_discount: number;
    usage_limit: number;
    used_count: number;
    user_limit: number;
    start_date: Date;
    end_date: Date;
    applicable_plans: number[];
    applicable_user_levels: string[];
    status: DiscountCodeStatus;
    created_by: number;
    created_at: Date;
    updated_at: Date;
    creator: User;
    usages: DiscountCodeUsage[];
    get is_expired(): boolean;
    get is_active(): boolean;
    get remaining_uses(): number | null;
}
//# sourceMappingURL=discount-code.entity.d.ts.map