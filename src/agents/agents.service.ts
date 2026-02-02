import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { AgentSettlementDto, WithdrawalRequestDto, WithdrawalApprovalDto, AgentReportDto } from './dto/agent-settlement.dto';

@Injectable()
export class AgentsService {
  private readonly logger = new Logger(AgentsService.name);

  constructor(private readonly databaseService: DatabaseService) {}

  async findAll() {
    const knex = this.databaseService.getKnex();
    
    return knex('agent_profiles')
      .select([
        'agent_profiles.*',
        'users.email as user_email',
      ])
      .leftJoin('users', 'agent_profiles.user_id', 'users.id')
      .orderBy('agent_profiles.created_at', 'desc');
  }

  async findOne(id: number) {
    const knex = this.databaseService.getKnex();
    
    const agent = await knex('agent_profiles')
      .select([
        'agent_profiles.*',
        'users.email as user_email',
      ])
      .leftJoin('users', 'agent_profiles.user_id', 'users.id')
      .where('agent_profiles.id', id)
      .first();

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    return agent;
  }

  // 一键结算所有代理返佣
  async settleAllCommissions(settlementDto: AgentSettlementDto, adminId: number): Promise<any> {
    const knex = this.databaseService.getKnex();
    const trx = await knex.transaction();

    try {
      // 获取待结算的代理
      let query = trx('agent_profiles')
        .select([
          'agent_profiles.id',
          'agent_profiles.user_id',
          'agent_profiles.level',
          'users.email',
          knex.raw('COALESCE(SUM(agent_commissions.amount), 0) as pending_commission')
        ])
        .leftJoin('users', 'agent_profiles.user_id', 'users.id')
        .leftJoin('agent_commissions', function() {
          this.on('agent_commissions.agent_id', '=', 'agent_profiles.id')
              .andOn('agent_commissions.status', '=', knex.raw('?', ['pending']));
        })
        .groupBy('agent_profiles.id', 'agent_profiles.user_id', 'agent_profiles.level', 'users.email')
        .having(knex.raw('COALESCE(SUM(agent_commissions.amount), 0)'), '>', 0);

      if (settlementDto.agent_ids && settlementDto.agent_ids.length > 0) {
        query = query.whereIn('agent_profiles.id', settlementDto.agent_ids);
      }

      const agentsToSettle = await query;

      if (agentsToSettle.length === 0) {
        throw new BadRequestException('没有找到待结算的代理');
      }

      const settlementResults = [];
      const settlementDate = new Date();

      for (const agent of agentsToSettle) {
        if (agent.pending_commission > 0) {
          // 创建结算记录
          const [settlementId] = await trx('agent_settlements').insert({
            agent_id: agent.id,
            commission_amount: agent.pending_commission,
            settlement_date: settlementDate,
            period_start: settlementDto.start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            period_end: settlementDto.end_date || new Date(),
            status: 'settled',
            settlement_reason: settlementDto.settlement_reason || '批量结算',
            settled_by: adminId,
            settled_at: settlementDate,
            settlement_details: {
              commission_count: await trx('agent_commissions')
                .where('agent_id', agent.id)
                .where('status', 'pending')
                .count('id as count')
                .first()
                .then(result => result.count)
            }
          });

          // 更新佣金状态为已结算
          await trx('agent_commissions')
            .where('agent_id', agent.id)
            .where('status', 'pending')
            .update({
              status: 'settled',
              settled_at: settlementDate
            });

          // 更新代理钱包余额
          await trx('wallet_accounts')
            .where('user_id', agent.user_id)
            .increment('balance', agent.pending_commission);

          // 创建钱包交易记录
          await trx('wallet_transactions').insert({
            wallet_id: await trx('wallet_accounts')
              .where('user_id', agent.user_id)
              .select('id')
              .first()
              .then(wallet => wallet.id),
            type: 'commission_settlement',
            amount: agent.pending_commission,
            balance_after: await trx('wallet_accounts')
              .where('user_id', agent.user_id)
              .select('balance')
              .first()
              .then(wallet => parseFloat(wallet.balance) + parseFloat(agent.pending_commission)),
            description: `代理佣金结算 - ${settlementDto.settlement_reason || '批量结算'}`,
            reference_type: 'agent_settlement',
            reference_id: settlementId,
            status: 'completed'
          });

          settlementResults.push({
            agent_id: agent.id,
            agent_email: agent.email,
            commission_amount: agent.pending_commission,
            settlement_id: settlementId
          });
        }
      }

      await trx.commit();

      this.logger.log(`批量结算完成，共结算 ${settlementResults.length} 个代理`);

      return {
        success: true,
        settlement_count: settlementResults.length,
        total_amount: settlementResults.reduce((sum, item) => sum + parseFloat(item.commission_amount), 0),
        settlement_date: settlementDate,
        details: settlementResults
      };

    } catch (error) {
      await trx.rollback();
      this.logger.error(`批量结算失败: ${error.message}`);
      throw error;
    }
  }

  // 获取对账报表
  async getReconciliationReport(reportDto: AgentReportDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    const startDate = reportDto.start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = reportDto.end_date || new Date();

    // 返佣支出总额
    const commissionExpense = await knex('agent_settlements')
      .sum('commission_amount as total_commission')
      .where('settlement_date', '>=', startDate)
      .where('settlement_date', '<=', endDate)
      .where('status', 'settled')
      .first();

    // 代理贡献营收
    const agentRevenue = await knex('orders')
      .select([
        'agent_profiles.id as agent_id',
        'agent_profiles.level',
        'users.email as agent_email',
        knex.raw('COUNT(orders.id) as order_count'),
        knex.raw('SUM(orders.amount) as total_revenue'),
        knex.raw('SUM(agent_commissions.amount) as total_commission')
      ])
      .leftJoin('agent_invitations', 'orders.user_id', 'agent_invitations.invited_user_id')
      .leftJoin('agent_profiles', 'agent_invitations.agent_id', 'agent_profiles.id')
      .leftJoin('users', 'agent_profiles.user_id', 'users.id')
      .leftJoin('agent_commissions', function() {
        this.on('agent_commissions.order_id', '=', 'orders.id')
            .andOn('agent_commissions.agent_id', '=', 'agent_profiles.id');
      })
      .where('orders.created_at', '>=', startDate)
      .where('orders.created_at', '<=', endDate)
      .where('orders.status', 'paid')
      .whereNotNull('agent_profiles.id')
      .groupBy('agent_profiles.id', 'agent_profiles.level', 'users.email')
      .orderBy('total_revenue', 'desc');

    // 总营收
    const totalRevenue = await knex('orders')
      .sum('amount as total')
      .where('created_at', '>=', startDate)
      .where('created_at', '<=', endDate)
      .where('status', 'paid')
      .first();

    const agentContributionRevenue = agentRevenue.reduce((sum, agent) => sum + parseFloat(agent.total_revenue || 0), 0);
    const contributionPercentage = totalRevenue.total > 0 ? (agentContributionRevenue / totalRevenue.total * 100) : 0;

    return {
      period: {
        start_date: startDate,
        end_date: endDate
      },
      summary: {
        total_commission_expense: parseFloat(commissionExpense.total_commission || 0),
        total_revenue: parseFloat(totalRevenue.total || 0),
        agent_contribution_revenue: agentContributionRevenue,
        contribution_percentage: contributionPercentage.toFixed(2)
      },
      agent_details: agentRevenue.map(agent => ({
        ...agent,
        total_revenue: parseFloat(agent.total_revenue || 0),
        total_commission: parseFloat(agent.total_commission || 0),
        commission_rate: agent.total_revenue > 0 ? (agent.total_commission / agent.total_revenue * 100).toFixed(2) : 0
      }))
    };
  }

  // 代理提现申请
  async createWithdrawalRequest(withdrawalDto: WithdrawalRequestDto): Promise<any> {
    const knex = this.databaseService.getKnex();
    const trx = await knex.transaction();

    try {
      // 检查代理余额
      const wallet = await trx('wallet_accounts')
        .where('user_id', withdrawalDto.agent_id)
        .first();

      if (!wallet || parseFloat(wallet.balance) < withdrawalDto.amount) {
        throw new BadRequestException('余额不足');
      }

      // 检查最小提现金额
      if (withdrawalDto.amount < 10) {
        throw new BadRequestException('最小提现金额为10元');
      }

      // 创建提现申请
      const [withdrawalId] = await trx('agent_withdrawals').insert({
        agent_id: withdrawalDto.agent_id,
        amount: withdrawalDto.amount,
        withdrawal_method: withdrawalDto.withdrawal_method || 'alipay',
        account_info: withdrawalDto.account_info,
        notes: withdrawalDto.notes,
        status: 'pending'
      });

      // 冻结余额
      await trx('wallet_accounts')
        .where('user_id', withdrawalDto.agent_id)
        .decrement('balance', withdrawalDto.amount)
        .increment('frozen_balance', withdrawalDto.amount);

      // 创建钱包交易记录
      await trx('wallet_transactions').insert({
        wallet_id: wallet.id,
        type: 'withdrawal_request',
        amount: -withdrawalDto.amount,
        balance_after: parseFloat(wallet.balance) - withdrawalDto.amount,
        description: `提现申请 - ${withdrawalDto.withdrawal_method}`,
        reference_type: 'agent_withdrawal',
        reference_id: withdrawalId,
        status: 'pending'
      });

      await trx.commit();

      return {
        withdrawal_id: withdrawalId,
        amount: withdrawalDto.amount,
        status: 'pending',
        message: '提现申请已提交，等待审核'
      };

    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  // 提现审核
  async approveWithdrawal(approvalDto: WithdrawalApprovalDto, adminId: number): Promise<any> {
    const knex = this.databaseService.getKnex();
    const trx = await knex.transaction();

    try {
      const withdrawal = await trx('agent_withdrawals')
        .where('id', approvalDto.withdrawal_id)
        .first();

      if (!withdrawal) {
        throw new NotFoundException('提现申请不存在');
      }

      if (withdrawal.status !== 'pending') {
        throw new BadRequestException('该提现申请已处理');
      }

      const wallet = await trx('wallet_accounts')
        .where('user_id', withdrawal.agent_id)
        .first();

      if (approvalDto.action === 'approved') {
        // 批准提现
        await trx('agent_withdrawals')
          .where('id', approvalDto.withdrawal_id)
          .update({
            status: 'approved',
            approved_at: new Date(),
            approved_by: adminId,
            admin_notes: approvalDto.admin_notes,
            transaction_id: approvalDto.transaction_id
          });

        // 减少冻结余额
        await trx('wallet_accounts')
          .where('user_id', withdrawal.agent_id)
          .decrement('frozen_balance', withdrawal.amount);

        // 更新交易记录
        await trx('wallet_transactions')
          .where('reference_type', 'agent_withdrawal')
          .where('reference_id', approvalDto.withdrawal_id)
          .update({
            status: 'completed',
            description: `提现已批准 - ${approvalDto.transaction_id || '手动处理'}`
          });

      } else {
        // 拒绝提现，退回余额
        await trx('agent_withdrawals')
          .where('id', approvalDto.withdrawal_id)
          .update({
            status: 'rejected',
            approved_at: new Date(),
            approved_by: adminId,
            admin_notes: approvalDto.admin_notes
          });

        // 退回余额
        await trx('wallet_accounts')
          .where('user_id', withdrawal.agent_id)
          .increment('balance', withdrawal.amount)
          .decrement('frozen_balance', withdrawal.amount);

        // 更新交易记录
        await trx('wallet_transactions')
          .where('reference_type', 'agent_withdrawal')
          .where('reference_id', approvalDto.withdrawal_id)
          .update({
            status: 'failed',
            description: `提现被拒绝 - ${approvalDto.admin_notes || '审核未通过'}`
          });
      }

      await trx.commit();

      return {
        withdrawal_id: approvalDto.withdrawal_id,
        action: approvalDto.action,
        message: approvalDto.action === 'approved' ? '提现已批准' : '提现已拒绝'
      };

    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  // 获取邀请关系树
  async getInvitationTree(agentId?: number): Promise<any> {
    const knex = this.databaseService.getKnex();

    // 递归查询邀请关系
    const buildTree = async (parentId: number, level: number = 0): Promise<any[]> => {
      if (level > 5) return []; // 限制递归深度

      const children = await knex('agent_invitations')
        .select([
          'agent_invitations.*',
          'agent_profiles.level as agent_level',
          'users.email as invited_email',
          'inviter_users.email as inviter_email',
          knex.raw('COUNT(orders.id) as order_count'),
          knex.raw('SUM(orders.amount) as total_revenue'),
          knex.raw('SUM(agent_commissions.amount) as total_commission')
        ])
        .leftJoin('users', 'agent_invitations.invited_user_id', 'users.id')
        .leftJoin('agent_profiles as inviter_profiles', 'agent_invitations.agent_id', 'inviter_profiles.id')
        .leftJoin('users as inviter_users', 'inviter_profiles.user_id', 'inviter_users.id')
        .leftJoin('agent_profiles', 'agent_invitations.invited_user_id', 'agent_profiles.user_id')
        .leftJoin('orders', 'agent_invitations.invited_user_id', 'orders.user_id')
        .leftJoin('agent_commissions', function() {
          this.on('agent_commissions.order_id', '=', 'orders.id')
              .andOn('agent_commissions.agent_id', '=', 'agent_invitations.agent_id');
        })
        .where('agent_invitations.agent_id', parentId)
        .groupBy([
          'agent_invitations.id',
          'agent_invitations.agent_id',
          'agent_invitations.invited_user_id',
          'agent_invitations.invitation_code',
          'agent_invitations.created_at',
          'agent_profiles.level',
          'users.email',
          'inviter_users.email'
        ]);

      const result = [];
      for (const child of children) {
        const childAgent = await knex('agent_profiles')
          .where('user_id', child.invited_user_id)
          .first();

        const node = {
          ...child,
          level: level + 1,
          total_revenue: parseFloat(child.total_revenue || 0),
          total_commission: parseFloat(child.total_commission || 0),
          children: childAgent ? await buildTree(childAgent.id, level + 1) : []
        };

        result.push(node);
      }

      return result;
    };

    if (agentId) {
      return await buildTree(agentId);
    } else {
      // 获取所有顶级代理
      const topAgents = await knex('agent_profiles')
        .select([
          'agent_profiles.*',
          'users.email'
        ])
        .leftJoin('users', 'agent_profiles.user_id', 'users.id')
        .where('agent_profiles.level', 1)
        .orderBy('agent_profiles.created_at', 'desc');

      const tree = [];
      for (const agent of topAgents) {
        const node = {
          ...agent,
          level: 0,
          children: await buildTree(agent.id, 0)
        };
        tree.push(node);
      }

      return tree;
    }
  }

  // 批量生成邀请码
  async generateInvitationCodes(agentId: number, count: number = 10): Promise<any> {
    const knex = this.databaseService.getKnex();

    const codes = [];
    for (let i = 0; i < count; i++) {
      const code = this.generateRandomCode();
      codes.push({
        agent_id: agentId,
        invitation_code: code,
        status: 'active',
        max_uses: 1,
        current_uses: 0,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30天后过期
      });
    }

    await knex('agent_invitation_codes').insert(codes);

    return {
      generated_count: count,
      codes: codes.map(c => c.invitation_code)
    };
  }

  // 作废邀请码
  async deactivateInvitationCodes(codeIds: number[]): Promise<any> {
    const knex = this.databaseService.getKnex();

    const updated = await knex('agent_invitation_codes')
      .whereIn('id', codeIds)
      .update({
        status: 'inactive',
        deactivated_at: new Date()
      });

    return {
      deactivated_count: updated
    };
  }

  // 监控邀请用户消费行为
  async monitorInvitedUserBehavior(): Promise<any> {
    const knex = this.databaseService.getKnex();

    // 检查异常频率的用户
    const suspiciousUsers = await knex('orders')
      .select([
        'orders.user_id',
        'users.email',
        'agent_invitations.agent_id',
        'agent_users.email as agent_email',
        knex.raw('COUNT(orders.id) as order_count'),
        knex.raw('SUM(orders.amount) as total_amount'),
        knex.raw('AVG(orders.amount) as avg_amount'),
        knex.raw('MIN(orders.created_at) as first_order'),
        knex.raw('MAX(orders.created_at) as last_order')
      ])
      .leftJoin('users', 'orders.user_id', 'users.id')
      .leftJoin('agent_invitations', 'orders.user_id', 'agent_invitations.invited_user_id')
      .leftJoin('agent_profiles', 'agent_invitations.agent_id', 'agent_profiles.id')
      .leftJoin('users as agent_users', 'agent_profiles.user_id', 'agent_users.id')
      .where('orders.created_at', '>=', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) // 最近7天
      .where('orders.status', 'paid')
      .whereNotNull('agent_invitations.agent_id')
      .groupBy([
        'orders.user_id',
        'users.email',
        'agent_invitations.agent_id',
        'agent_users.email'
      ])
      .having('order_count', '>', 10) // 7天内超过10单
      .orHaving('total_amount', '>', 1000) // 或总金额超过1000
      .orderBy('order_count', 'desc');

    return {
      suspicious_count: suspiciousUsers.length,
      users: suspiciousUsers.map(user => ({
        ...user,
        total_amount: parseFloat(user.total_amount),
        avg_amount: parseFloat(user.avg_amount),
        risk_score: this.calculateRiskScore(user)
      }))
    };
  }

  private generateRandomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private calculateRiskScore(user: any): number {
    let score = 0;

    // 订单频率评分
    if (user.order_count > 20) score += 30;
    else if (user.order_count > 10) score += 20;
    else if (user.order_count > 5) score += 10;

    // 金额评分
    if (user.total_amount > 2000) score += 30;
    else if (user.total_amount > 1000) score += 20;
    else if (user.total_amount > 500) score += 10;

    // 平均订单金额评分
    if (user.avg_amount > 200) score += 20;
    else if (user.avg_amount > 100) score += 10;

    // 时间跨度评分
    const timeSpan = new Date(user.last_order).getTime() - new Date(user.first_order).getTime();
    const days = timeSpan / (1000 * 60 * 60 * 24);
    if (days < 1) score += 40; // 一天内完成所有订单
    else if (days < 3) score += 20;

    return Math.min(score, 100);
  }
}
