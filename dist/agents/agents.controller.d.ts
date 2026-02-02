import { AgentsService } from './agents.service';
import { AgentSettlementDto, WithdrawalRequestDto, WithdrawalApprovalDto, AgentReportDto } from './dto/agent-settlement.dto';
export declare class AgentsController {
    private readonly agentsService;
    constructor(agentsService: AgentsService);
    findAll(): Promise<{
        success: boolean;
        data: {
            agents: any[];
        };
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: {
            agent: any;
        };
    }>;
    settleAllCommissions(settlementDto: AgentSettlementDto, req: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getReconciliationReport(reportDto: AgentReportDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    createWithdrawalRequest(withdrawalDto: WithdrawalRequestDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    approveWithdrawal(approvalDto: WithdrawalApprovalDto, req: any): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getInvitationTree(agentId?: number): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    generateInvitationCodes(agentId: number, count?: number): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    deactivateInvitationCodes(codeIds: number[]): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    monitorInvitedUserBehavior(): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
}
//# sourceMappingURL=agents.controller.d.ts.map