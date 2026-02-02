import { Controller, Get, Post, Body, Param, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AgentsService } from './agents.service';
import { AgentSettlementDto, WithdrawalRequestDto, WithdrawalApprovalDto, AgentReportDto } from './dto/agent-settlement.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Agents')
@Controller('admin/agents')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all agents' })
  @ApiResponse({ status: 200, description: 'Agents retrieved successfully' })
  async findAll() {
    const agents = await this.agentsService.findAll();
    return {
      success: true,
      data: { agents },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get agent by ID' })
  @ApiResponse({ status: 200, description: 'Agent retrieved successfully' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const agent = await this.agentsService.findOne(id);
    return {
      success: true,
      data: { agent },
    };
  }

  @Post('settlement/batch')
  @ApiOperation({ summary: 'Batch settle agent commissions' })
  async settleAllCommissions(@Body() settlementDto: AgentSettlementDto, @Request() req) {
    const result = await this.agentsService.settleAllCommissions(settlementDto, req.user.id);
    return {
      success: true,
      data: result,
      message: '批量结算完成'
    };
  }

  @Get('reports/reconciliation')
  @ApiOperation({ summary: 'Get reconciliation report' })
  async getReconciliationReport(@Body() reportDto: AgentReportDto) {
    const report = await this.agentsService.getReconciliationReport(reportDto);
    return {
      success: true,
      data: report,
      message: '对账报表获取成功'
    };
  }

  @Post('withdrawals')
  @ApiOperation({ summary: 'Create withdrawal request' })
  async createWithdrawalRequest(@Body() withdrawalDto: WithdrawalRequestDto) {
    const result = await this.agentsService.createWithdrawalRequest(withdrawalDto);
    return {
      success: true,
      data: result,
      message: '提现申请创建成功'
    };
  }

  @Post('withdrawals/approve')
  @ApiOperation({ summary: 'Approve or reject withdrawal' })
  async approveWithdrawal(@Body() approvalDto: WithdrawalApprovalDto, @Request() req) {
    const result = await this.agentsService.approveWithdrawal(approvalDto, req.user.id);
    return {
      success: true,
      data: result,
      message: '提现审核完成'
    };
  }

  @Get('invitation-tree/:agentId?')
  @ApiOperation({ summary: 'Get invitation relationship tree' })
  async getInvitationTree(@Param('agentId') agentId?: number) {
    const tree = await this.agentsService.getInvitationTree(agentId);
    return {
      success: true,
      data: tree,
      message: '邀请关系树获取成功'
    };
  }

  @Post(':agentId/invitation-codes')
  @ApiOperation({ summary: 'Generate invitation codes' })
  async generateInvitationCodes(
    @Param('agentId', ParseIntPipe) agentId: number,
    @Body('count') count: number = 10
  ) {
    const result = await this.agentsService.generateInvitationCodes(agentId, count);
    return {
      success: true,
      data: result,
      message: '邀请码生成成功'
    };
  }

  @Post('invitation-codes/deactivate')
  @ApiOperation({ summary: 'Deactivate invitation codes' })
  async deactivateInvitationCodes(@Body('codeIds') codeIds: number[]) {
    const result = await this.agentsService.deactivateInvitationCodes(codeIds);
    return {
      success: true,
      data: result,
      message: '邀请码作废成功'
    };
  }

  @Get('monitoring/behavior')
  @ApiOperation({ summary: 'Monitor invited user behavior' })
  async monitorInvitedUserBehavior() {
    const result = await this.agentsService.monitorInvitedUserBehavior();
    return {
      success: true,
      data: result,
      message: '用户行为监控数据获取成功'
    };
  }
}
