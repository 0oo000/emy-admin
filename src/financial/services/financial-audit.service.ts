import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { FinancialAuditLog, FinancialAuditOperationType } from '../entities/financial-audit-log.entity';

export interface CreateAuditLogDto {
  operation_type: FinancialAuditOperationType;
  entity_type: string;
  entity_id: number;
  user_id?: number;
  operator_id: number;
  before_data?: any;
  after_data?: any;
  changes?: any;
  ip_address?: string;
  user_agent?: string;
}

export interface AuditLogQueryDto {
  operation_type?: FinancialAuditOperationType;
  entity_type?: string;
  entity_id?: number;
  user_id?: number;
  operator_id?: number;
  start_date?: Date;
  end_date?: Date;
  risk_level?: 'low' | 'medium' | 'high';
  page?: number;
  limit?: number;
}

@Injectable()
export class FinancialAuditService {
  constructor(
    @InjectRepository(FinancialAuditLog)
    private auditLogRepository: Repository<FinancialAuditLog>,
  ) {}

  async log(createDto: CreateAuditLogDto): Promise<FinancialAuditLog> {
    const auditLog = this.auditLogRepository.create(createDto);
    return this.auditLogRepository.save(auditLog);
  }

  async findAll(query: AuditLogQueryDto = {}): Promise<{
    logs: FinancialAuditLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      operation_type,
      entity_type,
      entity_id,
      user_id,
      operator_id,
      start_date,
      end_date,
      risk_level,
      page = 1,
      limit = 20
    } = query;

    const queryBuilder = this.auditLogRepository
      .createQueryBuilder('log')
      .leftJoinAndSelect('log.user', 'user')
      .leftJoinAndSelect('log.operator', 'operator');

    if (operation_type) {
      queryBuilder.andWhere('log.operation_type = :operation_type', { operation_type });
    }

    if (entity_type) {
      queryBuilder.andWhere('log.entity_type = :entity_type', { entity_type });
    }

    if (entity_id) {
      queryBuilder.andWhere('log.entity_id = :entity_id', { entity_id });
    }

    if (user_id) {
      queryBuilder.andWhere('log.user_id = :user_id', { user_id });
    }

    if (operator_id) {
      queryBuilder.andWhere('log.operator_id = :operator_id', { operator_id });
    }

    if (start_date && end_date) {
      queryBuilder.andWhere('log.created_at BETWEEN :start_date AND :end_date', {
        start_date,
        end_date
      });
    }

    const total = await queryBuilder.getCount();
    let logs = await queryBuilder
      .orderBy('log.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    // 如果指定了风险等级，进行过滤
    if (risk_level) {
      logs = logs.filter(log => log.risk_level === risk_level);
    }

    return { logs, total, page, limit };
  }

  async findByEntity(entity_type: string, entity_id: number): Promise<FinancialAuditLog[]> {
    return this.auditLogRepository.find({
      where: { entity_type, entity_id },
      relations: ['user', 'operator'],
      order: { created_at: 'DESC' }
    });
  }

  async findByUser(user_id: number, limit = 50): Promise<FinancialAuditLog[]> {
    return this.auditLogRepository.find({
      where: { user_id },
      relations: ['operator'],
      order: { created_at: 'DESC' },
      take: limit
    });
  }

  async findByOperator(operator_id: number, limit = 50): Promise<FinancialAuditLog[]> {
    return this.auditLogRepository.find({
      where: { operator_id },
      relations: ['user'],
      order: { created_at: 'DESC' },
      take: limit
    });
  }

  async getStatistics(start_date?: Date, end_date?: Date): Promise<any> {
    const queryBuilder = this.auditLogRepository.createQueryBuilder('log');

    if (start_date && end_date) {
      queryBuilder.where('log.created_at BETWEEN :start_date AND :end_date', {
        start_date,
        end_date
      });
    }

    const total = await queryBuilder.getCount();

    const operationStats = await queryBuilder
      .select('log.operation_type', 'operation_type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('log.operation_type')
      .getRawMany();

    const entityStats = await queryBuilder
      .select('log.entity_type', 'entity_type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('log.entity_type')
      .getRawMany();

    // 获取高风险操作统计
    const allLogs = await queryBuilder.getMany();
    const riskStats = {
      low: allLogs.filter(log => log.risk_level === 'low').length,
      medium: allLogs.filter(log => log.risk_level === 'medium').length,
      high: allLogs.filter(log => log.risk_level === 'high').length,
    };

    // 获取最活跃的操作员
    const operatorStats = await queryBuilder
      .select('log.operator_id', 'operator_id')
      .addSelect('COUNT(*)', 'count')
      .groupBy('log.operator_id')
      .orderBy('count', 'DESC')
      .limit(10)
      .getRawMany();

    return {
      total_logs: total,
      operations_by_type: operationStats,
      operations_by_entity: entityStats,
      risk_distribution: riskStats,
      top_operators: operatorStats,
    };
  }

  async getRecentHighRiskOperations(limit = 20): Promise<FinancialAuditLog[]> {
    const logs = await this.auditLogRepository.find({
      relations: ['user', 'operator'],
      order: { created_at: 'DESC' },
      take: 100 // 获取更多记录用于过滤
    });

    return logs
      .filter(log => log.risk_level === 'high')
      .slice(0, limit);
  }

  async getOperationTimeline(entity_type: string, entity_id: number): Promise<FinancialAuditLog[]> {
    return this.auditLogRepository.find({
      where: { entity_type, entity_id },
      relations: ['user', 'operator'],
      order: { created_at: 'ASC' }
    });
  }

  async searchLogs(searchTerm: string, limit = 50): Promise<FinancialAuditLog[]> {
    return this.auditLogRepository
      .createQueryBuilder('log')
      .leftJoinAndSelect('log.user', 'user')
      .leftJoinAndSelect('log.operator', 'operator')
      .where('log.entity_type LIKE :search', { search: `%${searchTerm}%` })
      .orWhere('user.username LIKE :search', { search: `%${searchTerm}%` })
      .orWhere('operator.username LIKE :search', { search: `%${searchTerm}%` })
      .orderBy('log.created_at', 'DESC')
      .take(limit)
      .getMany();
  }

  async getDailyOperationCounts(days = 30): Promise<any[]> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);

    const results = await this.auditLogRepository
      .createQueryBuilder('log')
      .select('DATE(log.created_at)', 'date')
      .addSelect('COUNT(*)', 'count')
      .where('log.created_at BETWEEN :start_date AND :end_date', {
        start_date: startDate,
        end_date: endDate
      })
      .groupBy('DATE(log.created_at)')
      .orderBy('date', 'ASC')
      .getRawMany();

    return results.map(result => ({
      date: result.date,
      count: parseInt(result.count)
    }));
  }

  async getOperatorActivity(operator_id: number, days = 30): Promise<any> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);

    const total = await this.auditLogRepository.count({
      where: {
        operator_id,
        created_at: Between(startDate, endDate)
      }
    });

    const operationTypes = await this.auditLogRepository
      .createQueryBuilder('log')
      .select('log.operation_type', 'operation_type')
      .addSelect('COUNT(*)', 'count')
      .where('log.operator_id = :operator_id', { operator_id })
      .andWhere('log.created_at BETWEEN :start_date AND :end_date', {
        start_date: startDate,
        end_date: endDate
      })
      .groupBy('log.operation_type')
      .getRawMany();

    return {
      total_operations: total,
      operations_by_type: operationTypes,
      period: { start_date: startDate, end_date: endDate }
    };
  }

  async exportLogs(query: AuditLogQueryDto = {}): Promise<FinancialAuditLog[]> {
    const { logs } = await this.findAll({ ...query, limit: 10000 });
    return logs;
  }
}
