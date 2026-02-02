import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { 
  BalanceAdjustment, 
  BalanceAdjustmentType, 
  BalanceAdjustmentReason,
  BalanceAdjustmentReferenceType,
  BalanceAdjustmentApprovalStatus 
} from '../entities/balance-adjustment.entity';
import { FinancialAuditService } from './financial-audit.service';
import { FinancialAuditOperationType } from '../entities/financial-audit-log.entity';

export interface CreateBalanceAdjustmentDto {
  user_id: number;
  type: BalanceAdjustmentType;
  amount: number;
  reason: BalanceAdjustmentReason;
  description?: string;
  reference_type?: BalanceAdjustmentReferenceType;
  reference_id?: number;
  operator_id: number;
}

export interface ApproveBalanceAdjustmentDto {
  approval_status: BalanceAdjustmentApprovalStatus;
  approval_note?: string;
  approved_by: number;
}

export interface BalanceAdjustmentQueryDto {
  user_id?: number;
  type?: BalanceAdjustmentType;
  reason?: BalanceAdjustmentReason;
  approval_status?: BalanceAdjustmentApprovalStatus;
  operator_id?: number;
  start_date?: Date;
  end_date?: Date;
  page?: number;
  limit?: number;
}

@Injectable()
export class BalanceAdjustmentsService {
  constructor(
    @InjectRepository(BalanceAdjustment)
    private balanceAdjustmentRepository: Repository<BalanceAdjustment>,
    private financialAuditService: FinancialAuditService,
  ) {}

  async create(createDto: CreateBalanceAdjustmentDto): Promise<BalanceAdjustment> {
    const { user_id, type, amount, operator_id } = createDto;

    // 验证金额
    if (amount <= 0) {
      throw new BadRequestException('调整金额必须大于0');
    }

    // 获取用户当前余额（这里需要从用户服务获取）
    const currentBalance = await this.getUserBalance(user_id);
    
    // 计算调整后余额
    let afterBalance: number;
    if (type === BalanceAdjustmentType.INCREASE) {
      afterBalance = currentBalance + amount;
    } else {
      afterBalance = currentBalance - amount;
      // 检查余额是否足够
      if (afterBalance < 0) {
        throw new BadRequestException('余额不足，无法执行减少操作');
      }
    }

    // 创建调整记录
    const adjustment = this.balanceAdjustmentRepository.create({
      ...createDto,
      before_balance: currentBalance,
      after_balance: afterBalance,
      approval_status: this.requiresApproval(amount) 
        ? BalanceAdjustmentApprovalStatus.PENDING 
        : BalanceAdjustmentApprovalStatus.APPROVED,
    });

    const savedAdjustment = await this.balanceAdjustmentRepository.save(adjustment);

    // 如果不需要审批，直接执行调整
    if (!this.requiresApproval(amount)) {
      await this.executeAdjustment(savedAdjustment);
    }

    // 记录审计日志
    await this.financialAuditService.log({
      operation_type: FinancialAuditOperationType.BALANCE_ADJUSTMENT,
      entity_type: 'balance_adjustment',
      entity_id: savedAdjustment.id,
      user_id,
      operator_id,
      after_data: savedAdjustment,
    });

    return savedAdjustment;
  }

  async findAll(query: BalanceAdjustmentQueryDto = {}): Promise<{
    adjustments: BalanceAdjustment[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      user_id,
      type,
      reason,
      approval_status,
      operator_id,
      start_date,
      end_date,
      page = 1,
      limit = 20
    } = query;

    const queryBuilder = this.balanceAdjustmentRepository
      .createQueryBuilder('adjustment')
      .leftJoinAndSelect('adjustment.user', 'user')
      .leftJoinAndSelect('adjustment.operator', 'operator')
      .leftJoinAndSelect('adjustment.approver', 'approver');

    if (user_id) {
      queryBuilder.andWhere('adjustment.user_id = :user_id', { user_id });
    }

    if (type) {
      queryBuilder.andWhere('adjustment.type = :type', { type });
    }

    if (reason) {
      queryBuilder.andWhere('adjustment.reason = :reason', { reason });
    }

    if (approval_status) {
      queryBuilder.andWhere('adjustment.approval_status = :approval_status', { approval_status });
    }

    if (operator_id) {
      queryBuilder.andWhere('adjustment.operator_id = :operator_id', { operator_id });
    }

    if (start_date && end_date) {
      queryBuilder.andWhere('adjustment.created_at BETWEEN :start_date AND :end_date', {
        start_date,
        end_date
      });
    }

    const total = await queryBuilder.getCount();
    const adjustments = await queryBuilder
      .orderBy('adjustment.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return { adjustments, total, page, limit };
  }

  async findOne(id: number): Promise<BalanceAdjustment> {
    const adjustment = await this.balanceAdjustmentRepository.findOne({
      where: { id },
      relations: ['user', 'operator', 'approver']
    });

    if (!adjustment) {
      throw new NotFoundException('余额调整记录不存在');
    }

    return adjustment;
  }

  async approve(id: number, approveDto: ApproveBalanceAdjustmentDto): Promise<BalanceAdjustment> {
    const adjustment = await this.findOne(id);

    if (adjustment.approval_status !== BalanceAdjustmentApprovalStatus.PENDING) {
      throw new BadRequestException('该调整记录已经被处理');
    }

    const beforeData = { ...adjustment };

    // 更新审批状态
    adjustment.approval_status = approveDto.approval_status;
    adjustment.approved_by = approveDto.approved_by;
    adjustment.approved_at = new Date();
    adjustment.approval_note = approveDto.approval_note;

    const savedAdjustment = await this.balanceAdjustmentRepository.save(adjustment);

    // 如果审批通过，执行余额调整
    if (approveDto.approval_status === BalanceAdjustmentApprovalStatus.APPROVED) {
      await this.executeAdjustment(savedAdjustment);
    }

    // 记录审计日志
    await this.financialAuditService.log({
      operation_type: FinancialAuditOperationType.BALANCE_ADJUSTMENT,
      entity_type: 'balance_adjustment',
      entity_id: savedAdjustment.id,
      user_id: adjustment.user_id,
      operator_id: approveDto.approved_by,
      before_data: beforeData,
      after_data: savedAdjustment,
      changes: {
        approval_status: {
          from: beforeData.approval_status,
          to: savedAdjustment.approval_status
        }
      },
    });

    return savedAdjustment;
  }

  async getPendingApprovals(): Promise<BalanceAdjustment[]> {
    return this.balanceAdjustmentRepository.find({
      where: { approval_status: BalanceAdjustmentApprovalStatus.PENDING },
      relations: ['user', 'operator'],
      order: { created_at: 'ASC' }
    });
  }

  async getStatistics(): Promise<any> {
    const total = await this.balanceAdjustmentRepository.count();
    const pending = await this.balanceAdjustmentRepository.count({
      where: { approval_status: BalanceAdjustmentApprovalStatus.PENDING }
    });
    const approved = await this.balanceAdjustmentRepository.count({
      where: { approval_status: BalanceAdjustmentApprovalStatus.APPROVED }
    });
    const rejected = await this.balanceAdjustmentRepository.count({
      where: { approval_status: BalanceAdjustmentApprovalStatus.REJECTED }
    });

    const amountStats = await this.balanceAdjustmentRepository
      .createQueryBuilder('adjustment')
      .select('adjustment.type', 'type')
      .addSelect('SUM(adjustment.amount)', 'total_amount')
      .addSelect('COUNT(*)', 'count')
      .where('adjustment.approval_status = :status', { status: BalanceAdjustmentApprovalStatus.APPROVED })
      .groupBy('adjustment.type')
      .getRawMany();

    const reasonStats = await this.balanceAdjustmentRepository
      .createQueryBuilder('adjustment')
      .select('adjustment.reason', 'reason')
      .addSelect('COUNT(*)', 'count')
      .groupBy('adjustment.reason')
      .getRawMany();

    return {
      total_adjustments: total,
      pending_approvals: pending,
      approved_adjustments: approved,
      rejected_adjustments: rejected,
      amount_by_type: amountStats,
      adjustments_by_reason: reasonStats,
    };
  }

  async getUserAdjustmentHistory(user_id: number, limit = 10): Promise<BalanceAdjustment[]> {
    return this.balanceAdjustmentRepository.find({
      where: { user_id },
      relations: ['operator', 'approver'],
      order: { created_at: 'DESC' },
      take: limit
    });
  }

  private requiresApproval(amount: number): boolean {
    // 超过1000元的调整需要审批
    return amount >= 1000;
  }

  private async getUserBalance(user_id: number): Promise<number> {
    // 这里应该调用用户服务获取余额
    // 暂时返回模拟数据
    return 1000; // 模拟余额
  }

  private async executeAdjustment(adjustment: BalanceAdjustment): Promise<void> {
    // 这里应该调用用户服务执行实际的余额调整
    // 暂时只记录日志
    console.log(`执行余额调整: 用户${adjustment.user_id}, ${adjustment.type} ¥${adjustment.amount}`);
  }

  async validateAdjustment(createDto: CreateBalanceAdjustmentDto): Promise<{
    valid: boolean;
    message?: string;
    requires_approval?: boolean;
  }> {
    const { user_id, type, amount } = createDto;

    // 验证金额
    if (amount <= 0) {
      return { valid: false, message: '调整金额必须大于0' };
    }

    // 验证用户余额（减少操作时）
    if (type === BalanceAdjustmentType.DECREASE) {
      const currentBalance = await this.getUserBalance(user_id);
      if (currentBalance < amount) {
        return { valid: false, message: '用户余额不足' };
      }
    }

    // 检查是否需要审批
    const requiresApproval = this.requiresApproval(amount);

    return {
      valid: true,
      requires_approval: requiresApproval,
    };
  }
}
