import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like } from 'typeorm';
import { DiscountCode, DiscountCodeStatus, DiscountCodeType } from '../entities/discount-code.entity';
import { DiscountCodeUsage } from '../entities/discount-code-usage.entity';
import { FinancialAuditService } from './financial-audit.service';
import { FinancialAuditOperationType } from '../entities/financial-audit-log.entity';

export interface CreateDiscountCodeDto {
  code: string;
  name: string;
  description?: string;
  type: DiscountCodeType;
  value: number;
  min_amount?: number;
  max_discount?: number;
  usage_limit?: number;
  user_limit?: number;
  start_date: Date;
  end_date: Date;
  applicable_plans?: number[];
  applicable_user_levels?: string[];
  created_by: number;
}

export interface UpdateDiscountCodeDto {
  name?: string;
  description?: string;
  value?: number;
  min_amount?: number;
  max_discount?: number;
  usage_limit?: number;
  user_limit?: number;
  start_date?: Date;
  end_date?: Date;
  applicable_plans?: number[];
  applicable_user_levels?: string[];
  status?: DiscountCodeStatus;
}

export interface UseDiscountCodeDto {
  code: string;
  user_id: number;
  original_amount: number;
  order_id?: number;
}

export interface DiscountCodeQueryDto {
  status?: DiscountCodeStatus;
  type?: DiscountCodeType;
  search?: string;
  start_date?: Date;
  end_date?: Date;
  created_by?: number;
  page?: number;
  limit?: number;
}

@Injectable()
export class DiscountCodesService {
  constructor(
    @InjectRepository(DiscountCode)
    private discountCodeRepository: Repository<DiscountCode>,
    @InjectRepository(DiscountCodeUsage)
    private discountCodeUsageRepository: Repository<DiscountCodeUsage>,
    private financialAuditService: FinancialAuditService,
  ) {}

  async create(createDto: CreateDiscountCodeDto): Promise<DiscountCode> {
    // 检查代码是否已存在
    const existingCode = await this.discountCodeRepository.findOne({
      where: { code: createDto.code }
    });
    
    if (existingCode) {
      throw new BadRequestException('优惠码已存在');
    }

    // 验证日期
    if (createDto.start_date >= createDto.end_date) {
      throw new BadRequestException('开始时间必须早于结束时间');
    }

    // 验证优惠值
    if (createDto.type === DiscountCodeType.PERCENTAGE && createDto.value > 100) {
      throw new BadRequestException('百分比优惠不能超过100%');
    }

    const discountCode = this.discountCodeRepository.create(createDto);
    const savedCode = await this.discountCodeRepository.save(discountCode);

    // 记录审计日志
    await this.financialAuditService.log({
      operation_type: FinancialAuditOperationType.DISCOUNT_CODE_CREATE,
      entity_type: 'discount_code',
      entity_id: savedCode.id,
      operator_id: createDto.created_by,
      after_data: savedCode,
    });

    return savedCode;
  }

  async findAll(query: DiscountCodeQueryDto = {}): Promise<{
    codes: DiscountCode[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      status,
      type,
      search,
      start_date,
      end_date,
      created_by,
      page = 1,
      limit = 20
    } = query;

    const queryBuilder = this.discountCodeRepository
      .createQueryBuilder('code')
      .leftJoinAndSelect('code.creator', 'creator')
      .leftJoinAndSelect('code.usages', 'usages');

    if (status) {
      queryBuilder.andWhere('code.status = :status', { status });
    }

    if (type) {
      queryBuilder.andWhere('code.type = :type', { type });
    }

    if (search) {
      queryBuilder.andWhere(
        '(code.code LIKE :search OR code.name LIKE :search OR code.description LIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (start_date && end_date) {
      queryBuilder.andWhere('code.created_at BETWEEN :start_date AND :end_date', {
        start_date,
        end_date
      });
    }

    if (created_by) {
      queryBuilder.andWhere('code.created_by = :created_by', { created_by });
    }

    const total = await queryBuilder.getCount();
    const codes = await queryBuilder
      .orderBy('code.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return { codes, total, page, limit };
  }

  async findOne(id: number): Promise<DiscountCode> {
    const code = await this.discountCodeRepository.findOne({
      where: { id },
      relations: ['creator', 'usages', 'usages.user']
    });

    if (!code) {
      throw new NotFoundException('优惠码不存在');
    }

    return code;
  }

  async findByCode(code: string): Promise<DiscountCode> {
    const discountCode = await this.discountCodeRepository.findOne({
      where: { code },
      relations: ['usages']
    });

    if (!discountCode) {
      throw new NotFoundException('优惠码不存在');
    }

    return discountCode;
  }

  async update(id: number, updateDto: UpdateDiscountCodeDto, operator_id: number): Promise<DiscountCode> {
    const code = await this.findOne(id);
    const beforeData = { ...code };

    // 验证日期
    if (updateDto.start_date && updateDto.end_date && updateDto.start_date >= updateDto.end_date) {
      throw new BadRequestException('开始时间必须早于结束时间');
    }

    // 验证优惠值
    if ((updateDto as any).type === DiscountCodeType.PERCENTAGE && updateDto.value && updateDto.value > 100) {
      throw new BadRequestException('百分比优惠不能超过100%');
    }

    Object.assign(code, updateDto);
    const savedCode = await this.discountCodeRepository.save(code);

    // 记录审计日志
    await this.financialAuditService.log({
      operation_type: FinancialAuditOperationType.DISCOUNT_CODE_CREATE,
      entity_type: 'discount_code',
      entity_id: savedCode.id,
      operator_id,
      before_data: beforeData,
      after_data: savedCode,
      changes: this.getChanges(beforeData, savedCode),
    });

    return savedCode;
  }

  async use(useDto: UseDiscountCodeDto): Promise<{
    usage: DiscountCodeUsage;
    discount_amount: number;
    final_amount: number;
  }> {
    const { code, user_id, original_amount, order_id } = useDto;

    const discountCode = await this.findByCode(code);

    // 验证优惠码是否可用
    if (!discountCode.is_active) {
      throw new BadRequestException('优惠码不可用');
    }

    // 检查用户使用次数限制
    const userUsageCount = await this.discountCodeUsageRepository.count({
      where: {
        discount_code_id: discountCode.id,
        user_id
      }
    });

    if (userUsageCount >= discountCode.user_limit) {
      throw new BadRequestException('已达到使用次数限制');
    }

    // 检查最小消费金额
    if (original_amount < discountCode.min_amount) {
      throw new BadRequestException(`最小消费金额为¥${discountCode.min_amount}`);
    }

    // 计算优惠金额
    let discount_amount = 0;
    if (discountCode.type === DiscountCodeType.PERCENTAGE) {
      discount_amount = (original_amount * discountCode.value) / 100;
    } else if (discountCode.type === DiscountCodeType.FIXED_AMOUNT) {
      discount_amount = discountCode.value;
    }

    // 应用最大优惠限制
    if (discountCode.max_discount && discount_amount > discountCode.max_discount) {
      discount_amount = discountCode.max_discount;
    }

    // 确保优惠金额不超过原始金额
    discount_amount = Math.min(discount_amount, original_amount);
    const final_amount = original_amount - discount_amount;

    // 创建使用记录
    const usage = this.discountCodeUsageRepository.create({
      discount_code_id: discountCode.id,
      user_id,
      order_id,
      original_amount,
      discount_amount,
      final_amount,
    });

    const savedUsage = await this.discountCodeUsageRepository.save(usage);

    // 更新使用次数
    await this.discountCodeRepository.update(discountCode.id, {
      used_count: discountCode.used_count + 1
    });

    // 记录审计日志
    await this.financialAuditService.log({
      operation_type: FinancialAuditOperationType.DISCOUNT_CODE_USE,
      entity_type: 'discount_code_usage',
      entity_id: savedUsage.id,
      user_id,
      operator_id: user_id,
      after_data: savedUsage,
    });

    return { usage: savedUsage, discount_amount, final_amount };
  }

  async delete(id: number, operator_id: number): Promise<void> {
    const code = await this.findOne(id);

    // 检查是否有使用记录
    const usageCount = await this.discountCodeUsageRepository.count({
      where: { discount_code_id: id }
    });

    if (usageCount > 0) {
      throw new BadRequestException('该优惠码已被使用，无法删除');
    }

    await this.discountCodeRepository.remove(code);

    // 记录审计日志
    await this.financialAuditService.log({
      operation_type: FinancialAuditOperationType.DISCOUNT_CODE_CREATE,
      entity_type: 'discount_code',
      entity_id: id,
      operator_id,
      before_data: code,
    });
  }

  async validateCode(code: string, user_id: number, amount: number): Promise<{
    valid: boolean;
    message?: string;
    discount_amount?: number;
    final_amount?: number;
  }> {
    try {
      const discountCode = await this.findByCode(code);

      if (!discountCode.is_active) {
        return { valid: false, message: '优惠码不可用' };
      }

      // 检查用户使用次数限制
      const userUsageCount = await this.discountCodeUsageRepository.count({
        where: {
          discount_code_id: discountCode.id,
          user_id
        }
      });

      if (userUsageCount >= discountCode.user_limit) {
        return { valid: false, message: '已达到使用次数限制' };
      }

      // 检查最小消费金额
      if (amount < discountCode.min_amount) {
        return { valid: false, message: `最小消费金额为¥${discountCode.min_amount}` };
      }

      // 计算优惠金额
      let discount_amount = 0;
      if (discountCode.type === DiscountCodeType.PERCENTAGE) {
        discount_amount = (amount * discountCode.value) / 100;
      } else if (discountCode.type === DiscountCodeType.FIXED_AMOUNT) {
        discount_amount = discountCode.value;
      }

      // 应用最大优惠限制
      if (discountCode.max_discount && discount_amount > discountCode.max_discount) {
        discount_amount = discountCode.max_discount;
      }

      discount_amount = Math.min(discount_amount, amount);
      const final_amount = amount - discount_amount;

      return {
        valid: true,
        discount_amount,
        final_amount,
      };
    } catch (error) {
      return { valid: false, message: '优惠码不存在' };
    }
  }

  async getStatistics(): Promise<any> {
    const total = await this.discountCodeRepository.count();
    const active = await this.discountCodeRepository.count({
      where: { status: DiscountCodeStatus.ACTIVE }
    });
    const expired = await this.discountCodeRepository.count({
      where: { status: DiscountCodeStatus.EXPIRED }
    });

    const totalUsage = await this.discountCodeUsageRepository
      .createQueryBuilder('usage')
      .select('SUM(usage.discount_amount)', 'total_discount')
      .addSelect('COUNT(*)', 'total_uses')
      .getRawOne();

    return {
      total_codes: total,
      active_codes: active,
      expired_codes: expired,
      total_discount_amount: parseFloat(totalUsage.total_discount) || 0,
      total_uses: parseInt(totalUsage.total_uses) || 0,
    };
  }

  private getChanges(before: any, after: any): any {
    const changes = {};
    const keys = ['name', 'description', 'value', 'status', 'usage_limit'];

    for (const key of keys) {
      if (before[key] !== after[key]) {
        changes[key] = { from: before[key], to: after[key] };
      }
    }

    return changes;
  }
}
