import { User } from '../../users/entities/user.entity';
import { DiscountCode } from './discount-code.entity';
export declare class DiscountCodeUsage {
    id: number;
    discount_code_id: number;
    user_id: number;
    order_id: number;
    original_amount: number;
    discount_amount: number;
    final_amount: number;
    used_at: Date;
    discount_code: DiscountCode;
    user: User;
    get discount_percentage(): number;
    get savings(): number;
}
//# sourceMappingURL=discount-code-usage.entity.d.ts.map