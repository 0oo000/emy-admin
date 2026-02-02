import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RedemptionCode, RedemptionCodeType, RedemptionCodeStatus } from '../entities/redemption-code.entity';
import { RedemptionCodeBatch } from '../entities/redemption-code-batch.entity';
import { FinancialAuditService } from './financial-audit.service';
import { FinancialAuditOperationType } from '../entities/financial-audit-log.entity';

export interface CreateRedemptionCodeBatchDto {
  name: string;
  description?: string;
  type: RedemptionCodeType;
  value?: number;
  plan_id?: number;
  custom_config?: any;
  count: number;
  expires_at?: Date;
  created_by: number;
}

export interface UseRedemptionCodeDto {
  code: string;
  user_id: number;
}

export interface RedemptionCodeQueryDto {
  batch_id?: string;
  type?: RedemptionCodeType;
  status?: RedemptionCodeStatus;
  search?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class RedemptionCodesService {
  constructor(
    @InjectRepository(RedemptionCode)
    private redemptionCodeRepository: Repository<RedemptionCode>,
    @InjectRepository(RedemptionCodeBatch)
    private redemptionCodeBatchRepository: Repository<RedemptionCodeBatch>,
    private financialAuditService: FinancialAuditService,
  ) {}

  async createBatch(createDto: CreateRedemptionCodeBatchDto): Promise<{
    batch: RedemptionCodeBatch;
    codes: RedemptionCode[];
  }> {
    const batch_id = this.generateBatchId();

    // 创建批次记录
    const batch = this.redemptionCodeBatchRepository.create({
      batch_id,
      name: createDto.name,
      description: createDto.description,
      type: createDto.type,
      value: createDto.value,
      plan_id: createDto.plan_id,
      custom_config: createDto.custom_config,
      total_count: createDto.count,
      expires_at: createDto.expires_at,
      created_by: createDto.created_by,
    });

    const savedBatch = await this.redemptionCodeBatchRepository.save(batch);

    // 批量生成兑换码
    const codes: RedemptionCode[] = [];
    for (let i = 0; i < createDto.count; i++) {
      const code = this.redemptionCodeRepository.create({
        code: this.generateRedemptionCode(),
        batch_id,
        type: createDto.type,
        value: createDto.value,
        plan_id: createDto.plan_id,
        custom_config: createDto.custom_config,
        expires_at: createDto.expires_at,
        created_by: createDto.created_by,
      });
      codes.push(code);
    }

    const savedCodes = await this.redemptionCodeRepository.save(codes);

    // 记录审计日志
    await this.financialAuditService.log({
      operation_type: FinancialAuditOperationType.REDEMPTION_CODE_CREATE,
      entity_type: 'redemption_code_batch',
      entity_id: savedBatch.id,
      operator_id: createDto.created_by,
      after_data: { batch: savedBatch, codes_count: savedCodes.length },
    });

    return { batch: savedBatch, codes: savedCodes };
  }

  async findAllBatches(query: any = {}): Promise<{
    batches: RedemptionCodeBatch[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { page = 1, limit = 20, search, type } = query;

    const queryBuilder = this.redemptionCodeBatchRepository
      .createQueryBuilder('batch')
      .leftJoinAndSelect('batch.creator', 'creator');

    if (search) {
      queryBuilder.andWhere(
        '(batch.name LIKE :search OR batch.description LIKE :search OR batch.batch_id LIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (type) {
      queryBuilder.andWhere('batch.type = :type', { type });
    }

    const total = await queryBuilder.getCount();
    const batches = await queryBuilder
      .orderBy('batch.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return { batches, total, page, limit };
  }

  async findAllCodes(query: RedemptionCodeQueryDto = {}): Promise<{
    codes: RedemptionCode[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      batch_id,
      type,
      status,
      search,
      page = 1,
      limit = 20
    } = query;

    const queryBuilder = this.redemptionCodeRepository
      .createQueryBuilder('code')
      .leftJoinAndSelect('code.user', 'user')
      .leftJoinAndSelect('code.creator', 'creator');

    if (batch_id) {
      queryBuilder.andWhere('code.batch_id = :batch_id', { batch_id });
    }

    if (type) {
      queryBuilder.andWhere('code.type = :type', { type });
    }

    if (status) {
      queryBuilder.andWhere('code.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere('code.code LIKE :search', { search: `%${search}%` });
    }

    const total = await queryBuilder.getCount();
    const codes = await queryBuilder
      .orderBy('code.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return { codes, total, page, limit };
  }

  async findByCode(code: string): Promise<RedemptionCode> {
    const redemptionCode = await this.redemptionCodeRepository.findOne({
      where: { code },
      relations: ['user', 'creator']
    });

    if (!redemptionCode) {
      throw new NotFoundException('兑换码不存在');
    }

    return redemptionCode;
  }

  async use(useDto: UseRedemptionCodeDto): Promise<{
    code: RedemptionCode;
    result: any;
  }> {
    const { code, user_id } = useDto;

    const redemptionCode = await this.findByCode(code);

    // 验证兑换码是否可用
    if (!redemptionCode.is_available) {
      if (redemptionCode.status === RedemptionCodeStatus.USED) {
        throw new BadRequestException('兑换码已被使用');
      }
      if (redemptionCode.status === RedemptionCodeStatus.EXPIRED) {
        throw new BadRequestException('兑换码已过期');
      }
      if (redemptionCode.status === RedemptionCodeStatus.DISABLED) {
        throw new BadRequestException('兑换码已被禁用');
      }
      throw new BadRequestException('兑换码不可用');
    }

    // 更新兑换码状态
    redemptionCode.status = RedemptionCodeStatus.USED;
    redemptionCode.used_by = user_id;
    redemptionCode.used_at = new Date();

    const savedCode = await this.redemptionCodeRepository.save(redemptionCode);

    // 更新批次使用计数
    await this.redemptionCodeBatchRepository
      .createQueryBuilder()
      .update()
      .set({ used_count: () => 'used_count + 1' })
      .where('batch_id = :batch_id', { batch_id: redemptionCode.batch_id })
      .execute();

    // 执行兑换逻辑
    const result = await this.executeRedemption(redemptionCode, user_id);

    // 记录审计日志
    await this.financialAuditService.log({
      operation_type: FinancialAuditOperationType.REDEMPTION_CODE_USE,
      entity_type: 'redemption_code',
      entity_id: savedCode.id,
      user_id,
      operator_id: user_id,
      before_data: { status: RedemptionCodeStatus.UNUSED },
      after_data: savedCode,
      changes: { status: { from: RedemptionCodeStatus.UNUSED, to: RedemptionCodeStatus.USED } },
    });

    return { code: savedCode, result };
  }

  async validateCode(code: string): Promise<{
    valid: boolean;
    message?: string;
    code_info?: RedemptionCode;
  }> {
    try {
      const redemptionCode = await this.findByCode(code);

      if (!redemptionCode.is_available) {
        let message = '兑换码不可用';
        if (redemptionCode.status === RedemptionCodeStatus.USED) {
          message = '兑换码已被使用';
        } else if (redemptionCode.is_expired) {
          message = '兑换码已过期';
        }
        return { valid: false, message };
      }

      return {
        valid: true,
        code_info: redemptionCode,
      };
    } catch (error) {
      return { valid: false, message: '兑换码不存在' };
    }
  }

  async getStatistics(): Promise<any> {
    const totalBatches = await this.redemptionCodeBatchRepository.count();
    const totalCodes = await this.redemptionCodeRepository.count();
    const usedCodes = await this.redemptionCodeRepository.count({
      where: { status: RedemptionCodeStatus.USED }
    });
    const expiredCodes = await this.redemptionCodeRepository.count({
      where: { status: RedemptionCodeStatus.EXPIRED }
    });

    const typeStats = await this.redemptionCodeRepository
      .createQueryBuilder('code')
      .select('code.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('code.type')
      .getRawMany();

    return {
      total_batches: totalBatches,
      total_codes: totalCodes,
      used_codes: usedCodes,
      expired_codes: expiredCodes,
      available_codes: totalCodes - usedCodes - expiredCodes,
      usage_rate: totalCodes > 0 ? (usedCodes / totalCodes) * 100 : 0,
      type_distribution: typeStats,
    };
  }

  private generateBatchId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `BATCH_${timestamp}_${random}`.toUpperCase();
  }

  private generateRedemptionCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'RC';
    for (let i = 0; i < 10; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private async executeRedemption(code: RedemptionCode, user_id: number): Promise<any> {
    // 这里实现具体的兑换逻辑
    // 根据兑换码类型执行不同的操作
    switch (code.type) {
      case RedemptionCodeType.BALANCE:
        // 增加用户余额
        return { type: 'balance', amount: code.value };
      
      case RedemptionCodeType.PLAN:
        // 分配套餐
        return { type: 'plan', plan_id: code.plan_id };
      
      case RedemptionCodeType.DAYS:
        // 增加天数
        return { type: 'days', days: code.value };
      
      case RedemptionCodeType.CUSTOM:
        // 自定义逻辑
        return { type: 'custom', config: code.custom_config };
      
      default:
        throw new BadRequestException('未知的兑换码类型');
    }
  }
}
