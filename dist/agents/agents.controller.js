"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const agents_service_1 = require("./agents.service");
const agent_settlement_dto_1 = require("./dto/agent-settlement.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
let AgentsController = class AgentsController {
    constructor(agentsService) {
        this.agentsService = agentsService;
    }
    async findAll() {
        const agents = await this.agentsService.findAll();
        return {
            success: true,
            data: { agents },
        };
    }
    async findOne(id) {
        const agent = await this.agentsService.findOne(id);
        return {
            success: true,
            data: { agent },
        };
    }
    async settleAllCommissions(settlementDto, req) {
        const result = await this.agentsService.settleAllCommissions(settlementDto, req.user.id);
        return {
            success: true,
            data: result,
            message: '批量结算完成'
        };
    }
    async getReconciliationReport(reportDto) {
        const report = await this.agentsService.getReconciliationReport(reportDto);
        return {
            success: true,
            data: report,
            message: '对账报表获取成功'
        };
    }
    async createWithdrawalRequest(withdrawalDto) {
        const result = await this.agentsService.createWithdrawalRequest(withdrawalDto);
        return {
            success: true,
            data: result,
            message: '提现申请创建成功'
        };
    }
    async approveWithdrawal(approvalDto, req) {
        const result = await this.agentsService.approveWithdrawal(approvalDto, req.user.id);
        return {
            success: true,
            data: result,
            message: '提现审核完成'
        };
    }
    async getInvitationTree(agentId) {
        const tree = await this.agentsService.getInvitationTree(agentId);
        return {
            success: true,
            data: tree,
            message: '邀请关系树获取成功'
        };
    }
    async generateInvitationCodes(agentId, count = 10) {
        const result = await this.agentsService.generateInvitationCodes(agentId, count);
        return {
            success: true,
            data: result,
            message: '邀请码生成成功'
        };
    }
    async deactivateInvitationCodes(codeIds) {
        const result = await this.agentsService.deactivateInvitationCodes(codeIds);
        return {
            success: true,
            data: result,
            message: '邀请码作废成功'
        };
    }
    async monitorInvitedUserBehavior() {
        const result = await this.agentsService.monitorInvitedUserBehavior();
        return {
            success: true,
            data: result,
            message: '用户行为监控数据获取成功'
        };
    }
};
exports.AgentsController = AgentsController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all agents' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Agents retrieved successfully' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get agent by ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Agent retrieved successfully' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)('settlement/batch'),
    (0, swagger_1.ApiOperation)({ summary: 'Batch settle agent commissions' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [agent_settlement_dto_1.AgentSettlementDto, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "settleAllCommissions", null);
__decorate([
    (0, common_1.Get)('reports/reconciliation'),
    (0, swagger_1.ApiOperation)({ summary: 'Get reconciliation report' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [agent_settlement_dto_1.AgentReportDto]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getReconciliationReport", null);
__decorate([
    (0, common_1.Post)('withdrawals'),
    (0, swagger_1.ApiOperation)({ summary: 'Create withdrawal request' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [agent_settlement_dto_1.WithdrawalRequestDto]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "createWithdrawalRequest", null);
__decorate([
    (0, common_1.Post)('withdrawals/approve'),
    (0, swagger_1.ApiOperation)({ summary: 'Approve or reject withdrawal' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [agent_settlement_dto_1.WithdrawalApprovalDto, Object]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "approveWithdrawal", null);
__decorate([
    (0, common_1.Get)('invitation-tree/:agentId?'),
    (0, swagger_1.ApiOperation)({ summary: 'Get invitation relationship tree' }),
    __param(0, (0, common_1.Param)('agentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "getInvitationTree", null);
__decorate([
    (0, common_1.Post)(':agentId/invitation-codes'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate invitation codes' }),
    __param(0, (0, common_1.Param)('agentId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('count')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "generateInvitationCodes", null);
__decorate([
    (0, common_1.Post)('invitation-codes/deactivate'),
    (0, swagger_1.ApiOperation)({ summary: 'Deactivate invitation codes' }),
    __param(0, (0, common_1.Body)('codeIds')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array]),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "deactivateInvitationCodes", null);
__decorate([
    (0, common_1.Get)('monitoring/behavior'),
    (0, swagger_1.ApiOperation)({ summary: 'Monitor invited user behavior' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AgentsController.prototype, "monitorInvitedUserBehavior", null);
exports.AgentsController = AgentsController = __decorate([
    (0, swagger_1.ApiTags)('Agents'),
    (0, common_1.Controller)('admin/agents'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __metadata("design:paramtypes", [agents_service_1.AgentsService])
], AgentsController);
//# sourceMappingURL=agents.controller.js.map