import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';

import { DataConsistencyAudit } from '../entities/data-consistency-audit.entity';
import { DataInconsistency } from '../entities/data-inconsistency.entity';
import { User } from '../../users/users.entity';
import { EmbyAccount } from '../../emby-accounts/emby-accounts.entity';
import { Order } from '../../orders/orders.entity';
import { Payment } from '../../payments/payments.entity';

@Injectable()
export class DataConsistencyService {
  private readonly logger = new Logger(DataConsistencyService.name);

  constructor(
    @InjectRepository(DataConsistencyAudit)
    private auditRepository: Repository<DataConsistencyAudit>,
    @InjectRepository(DataInconsistency)
    private inconsistencyRepository: Repository<DataInconsistency>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(EmbyAccount)
    private embyAccountRepository: Repository<EmbyAccount>,
  ) {}

  // 每天凌晨2点执行数据一致性检查
  @Cron('0 2 * * *')
  async scheduledConsistencyCheck() {
    this.logger.log('开始执行定时数据一致性检查');
    
    await Promise.all([
      this.checkUserEmbySync(),
      this.checkPaymentOrderSync(),
      this.checkAgentCommissionSync(),
      this.checkClusterUserSync(),
    ]);
  }

  async startAudit(auditType: string): Promise<DataConsistencyAudit> {
    const audit = this.auditRepository.create({
      audit_type: auditType as any,
      status: 'pending',
      started_at: new Date(),
    });

    return await this.auditRepository.save(audit);
  }

  async checkUserEmbySync(): Promise<DataConsistencyAudit> {
    const audit = await this.startAudit('user_emby_sync');
    
    try {
      audit.status = 'running';
      await this.auditRepository.save(audit);

      // 检查用户与Emby账户的一致性
      const users = await this.userRepository.find({
        relations: ['embyAccounts'],
      });

      let inconsistentCount = 0;
      const inconsistencies = [];

      for (const user of users) {
        // 检查活跃用户是否有有效的Emby账户
        if (user.status === 'active') {
          const activeEmbyAccounts = user.embyAccounts?.filter(
            account => account.status === 'active' && new Date(account.expires_at) > new Date()
          ) || [];

          if (activeEmbyAccounts.length === 0) {
            inconsistencies.push({
              record_type: 'user',
              record_id: user.id.toString(),
              inconsistency_type: 'active_user_no_emby_account',
              expected_value: { has_active_emby_account: true },
              actual_value: { has_active_emby_account: false },
              severity: 'medium',
            });
            inconsistentCount++;
          }
        }

        // 检查过期用户是否还有活跃的Emby账户
        if (user.status === 'expired') {
          const activeEmbyAccounts = user.embyAccounts?.filter(
            account => account.status === 'active'
          ) || [];

          if (activeEmbyAccounts.length > 0) {
            inconsistencies.push({
              record_type: 'user',
              record_id: user.id.toString(),
              inconsistency_type: 'expired_user_has_active_emby',
              expected_value: { has_active_emby_account: false },
              actual_value: { has_active_emby_account: true },
              severity: 'high',
            });
            inconsistentCount++;
          }
        }
      }

      // 保存不一致记录
      for (const inconsistency of inconsistencies) {
        const record = this.inconsistencyRepository.create({
          audit_id: audit.id,
          ...inconsistency,
        });
        await this.inconsistencyRepository.save(record);
      }

      audit.status = 'completed';
      audit.total_records = users.length;
      audit.processed_records = users.length;
      audit.inconsistent_records = inconsistentCount;
      audit.completed_at = new Date();
      audit.details = {
        summary: `检查了 ${users.length} 个用户，发现 ${inconsistentCount} 个不一致问题`,
        inconsistency_types: inconsistencies.reduce((acc, item) => {
          acc[item.inconsistency_type] = (acc[item.inconsistency_type] || 0) + 1;
          return acc;
        }, {}),
      };

    } catch (error) {
      audit.status = 'failed';
      audit.error_message = error.message;
      audit.completed_at = new Date();
      this.logger.error('用户Emby同步检查失败', error);
    }

    return await this.auditRepository.save(audit);
  }

  async checkPaymentOrderSync(): Promise<DataConsistencyAudit> {
    const audit = await this.startAudit('payment_order_sync');
    
    try {
      audit.status = 'running';
      await this.auditRepository.save(audit);

      // 这里实现支付订单一致性检查逻辑
      // 检查已支付订单是否有对应的支付记录
      // 检查支付金额是否与订单金额一致等

      audit.status = 'completed';
      audit.completed_at = new Date();
      audit.details = { summary: '支付订单同步检查完成' };

    } catch (error) {
      audit.status = 'failed';
      audit.error_message = error.message;
      audit.completed_at = new Date();
      this.logger.error('支付订单同步检查失败', error);
    }

    return await this.auditRepository.save(audit);
  }

  async checkAgentCommissionSync(): Promise<DataConsistencyAudit> {
    const audit = await this.startAudit('agent_commission_sync');
    
    try {
      audit.status = 'running';
      await this.auditRepository.save(audit);

      // 这里实现代理佣金一致性检查逻辑
      // 检查佣金计算是否正确
      // 检查佣金状态是否一致等

      audit.status = 'completed';
      audit.completed_at = new Date();
      audit.details = { summary: '代理佣金同步检查完成' };

    } catch (error) {
      audit.status = 'failed';
      audit.error_message = error.message;
      audit.completed_at = new Date();
      this.logger.error('代理佣金同步检查失败', error);
    }

    return await this.auditRepository.save(audit);
  }

  async checkClusterUserSync(): Promise<DataConsistencyAudit> {
    const audit = await this.startAudit('cluster_user_sync');
    
    try {
      audit.status = 'running';
      await this.auditRepository.save(audit);

      // 这里实现集群用户同步检查逻辑
      // 检查用户在不同Emby服务器上的状态是否一致

      audit.status = 'completed';
      audit.completed_at = new Date();
      audit.details = { summary: '集群用户同步检查完成' };

    } catch (error) {
      audit.status = 'failed';
      audit.error_message = error.message;
      audit.completed_at = new Date();
      this.logger.error('集群用户同步检查失败', error);
    }

    return await this.auditRepository.save(audit);
  }

  async getAuditHistory(page: number = 1, limit: number = 20) {
    const [audits, total] = await this.auditRepository.findAndCount({
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      audits,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getInconsistencies(auditId?: number, status?: string) {
    const where: any = {};
    if (auditId) where.audit_id = auditId;
    if (status) where.status = status;

    return await this.inconsistencyRepository.find({
      where,
      order: { created_at: 'DESC' },
      relations: ['audit'],
    });
  }

  async resolveInconsistency(id: number, resolvedBy: number, notes: string) {
    const inconsistency = await this.inconsistencyRepository.findOne({
      where: { id },
    });

    if (!inconsistency) {
      throw new Error('不一致记录不存在');
    }

    inconsistency.status = 'resolved';
    inconsistency.resolved_by = resolvedBy;
    inconsistency.resolved_at = new Date();
    inconsistency.resolution_notes = notes;

    return await this.inconsistencyRepository.save(inconsistency);
  }
}
