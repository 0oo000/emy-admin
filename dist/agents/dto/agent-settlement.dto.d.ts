export declare class AgentSettlementDto {
    agent_ids?: number[];
    start_date?: string;
    end_date?: string;
    status?: string;
    settlement_reason?: string;
}
export declare class WithdrawalRequestDto {
    agent_id: number;
    amount: number;
    withdrawal_method?: string;
    account_info?: string;
    notes?: string;
}
export declare class WithdrawalApprovalDto {
    withdrawal_id: number;
    action: string;
    admin_notes?: string;
    transaction_id?: string;
}
export declare class AgentReportDto {
    start_date?: string;
    end_date?: string;
    group_by?: string;
    agent_ids?: number[];
    sort_by?: string;
}
//# sourceMappingURL=agent-settlement.dto.d.ts.map