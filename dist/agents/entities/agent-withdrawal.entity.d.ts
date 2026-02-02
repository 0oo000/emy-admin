import { User } from '../../users/users.entity';
export declare class AgentWithdrawal {
    id: number;
    agent_id: number;
    amount: number;
    status: string;
    withdrawal_method: string;
    account_info: string;
    notes: string;
    admin_notes: string;
    transaction_id: string;
    approved_at: Date;
    approved_by: number;
    completed_at: Date;
    fee: number;
    actual_amount: number;
    agent: User;
    approver: User;
    created_at: Date;
    updated_at: Date;
}
export declare class AgentSettlement {
    id: number;
    agent_id: number;
    commission_amount: number;
    settlement_date: Date;
    period_start: Date;
    period_end: Date;
    status: string;
    settlement_reason: string;
    settled_by: number;
    settled_at: Date;
    settlement_details: any;
    agent: User;
    settler: User;
    created_at: Date;
    updated_at: Date;
}
//# sourceMappingURL=agent-withdrawal.entity.d.ts.map