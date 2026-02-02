import { DatabaseService } from '../database/database.service';
import { AgentSettlementDto, WithdrawalRequestDto, WithdrawalApprovalDto, AgentReportDto } from './dto/agent-settlement.dto';
export declare class AgentsService {
    private readonly databaseService;
    private readonly logger;
    constructor(databaseService: DatabaseService);
    findAll(): Promise<any[]>;
    findOne(id: number): Promise<any>;
    settleAllCommissions(settlementDto: AgentSettlementDto, adminId: number): Promise<any>;
    getReconciliationReport(reportDto: AgentReportDto): Promise<any>;
    createWithdrawalRequest(withdrawalDto: WithdrawalRequestDto): Promise<any>;
    approveWithdrawal(approvalDto: WithdrawalApprovalDto, adminId: number): Promise<any>;
    getInvitationTree(agentId?: number): Promise<any>;
    generateInvitationCodes(agentId: number, count?: number): Promise<any>;
    deactivateInvitationCodes(codeIds: number[]): Promise<any>;
    monitorInvitedUserBehavior(): Promise<any>;
    private generateRandomCode;
    private calculateRiskScore;
}
//# sourceMappingURL=agents.service.d.ts.map