import { User } from '../../users/entities/user.entity';
import { RedemptionCodeType } from './redemption-code.entity';
export declare class RedemptionCodeBatch {
    id: number;
    batch_id: string;
    name: string;
    description: string;
    type: RedemptionCodeType;
    value: number;
    plan_id: number;
    custom_config: any;
    total_count: number;
    used_count: number;
    expires_at: Date;
    created_by: number;
    created_at: Date;
    updated_at: Date;
    creator: User;
    get remaining_count(): number;
    get usage_percentage(): number;
    get is_expired(): boolean;
    get is_fully_used(): boolean;
    get status(): string;
    get display_value(): string;
}
//# sourceMappingURL=redemption-code-batch.entity.d.ts.map