import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';

import { AuditLog } from '../entities/audit-log.entity';
import { LoginLog } from '../entities/login-log.entity';
import { SecurityConfigService } from './security-config.service';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectRepository(AuditLog)
    private auditRepository: Repository<AuditLog>,
    @InjectRepository(LoginLog)
    private loginRepository: Repository<LoginLog>,
    private securityConfigService: SecurityConfigService,
  ) {}

  // 每天凌晨清理过期的审计日志
  @Cron('0 2 * * *')
  async cleanupExpiredLogs() {
    this.logger.log('清理过期的审计日志');
    
    const config = await this.securityConfigService.getConfig('audit_settings');
    const retentionDays = config?.retention_days || 365;
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    const [auditDeleted, loginDeleted] = await Promise.all([
      this.auditRepository.delete({
        created_at: Between(new Date('1970-01-01'), cutoffDate),
      }),
      this.loginRepository.delete({
        created_at: Between(new Date('1970-01-01'), cutoffDate),
      }),
    ]);

    this.logger.log(`清理完成: 审计日志 ${auditDeleted.affected} 条, 登录日志 ${loginDeleted.affected} 条`);
  }

  async log(data: {
    user_id?: number;
    action: string;
    resource_type: string;
    resource_id?: string;
    old_values?: any;
    new_values?: any;
    ip_address?: string;
    user_agent?: string;
    request_id?: string;
    session_id?: string;
    result: 'success' | 'failure' | 'error';
    error_message?: string;
    metadata?: any;
  }) {
    try {
      // 获取审计配置
      const config = await this.securityConfigService.getConfig('audit_settings');
      
      // 检查是否需要记录此类操作
      if (!this.shouldLog(data.action, config)) {
        return;
      }

      // 过滤敏感字段
      const filteredData = this.filterSensitiveData(data, config);

      const auditLog = this.auditRepository.create(filteredData);
      await this.auditRepository.save(auditLog);

    } catch (error) {
      this.logger.error('记录审计日志失败', error);
      // 审计日志记录失败不应该影响主要业务流程
    }
  }

  async logLogin(data: {
    user_id?: number;
    username: string;
    login_type: 'password' | 'totp' | 'api_key' | 'oauth';
    ip_address: string;
    user_agent?: string;
    location?: any;
    device_info?: any;
    result: 'success' | 'failure';
    failure_reason?: string;
    session_id?: string;
  }) {
    try {
      const loginLog = this.loginRepository.create(data);
      await this.loginRepository.save(loginLog);

      // 检测可疑登录活动
      await this.detectSuspiciousLogin(data);

    } catch (error) {
      this.logger.error('记录登录日志失败', error);
    }
  }

  async getAuditLogs(filters: {
    user_id?: number;
    action?: string;
    resource_type?: string;
    resource_id?: string;
    result?: string;
    start_date?: Date;
    end_date?: Date;
    page?: number;
    limit?: number;
  }) {
    const {
      user_id,
      action,
      resource_type,
      resource_id,
      result,
      start_date,
      end_date,
      page = 1,
      limit = 50,
    } = filters;

    const where: any = {};
    if (user_id) where.user_id = user_id;
    if (action) where.action = action;
    if (resource_type) where.resource_type = resource_type;
    if (resource_id) where.resource_id = resource_id;
    if (result) where.result = result;
    if (start_date && end_date) {
      where.created_at = Between(start_date, end_date);
    }

    const [logs, total] = await this.auditRepository.findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['user'],
    });

    return {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getLoginLogs(filters: {
    user_id?: number;
    username?: string;
    login_type?: string;
    ip_address?: string;
    result?: string;
    start_date?: Date;
    end_date?: Date;
    page?: number;
    limit?: number;
  }) {
    const {
      user_id,
      username,
      login_type,
      ip_address,
      result,
      start_date,
      end_date,
      page = 1,
      limit = 50,
    } = filters;

    const where: any = {};
    if (user_id) where.user_id = user_id;
    if (username) where.username = username;
    if (login_type) where.login_type = login_type;
    if (ip_address) where.ip_address = ip_address;
    if (result) where.result = result;
    if (start_date && end_date) {
      where.created_at = Between(start_date, end_date);
    }

    const [logs, total] = await this.loginRepository.findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['user'],
    });

    return {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAuditStatistics(startDate: Date, endDate: Date) {
    const auditStats = await this.auditRepository
      .createQueryBuilder('audit')
      .select([
        'audit.action',
        'audit.resource_type',
        'audit.result',
        'COUNT(*) as count',
      ])
      .where('audit.created_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('audit.action, audit.resource_type, audit.result')
      .getRawMany();

    const loginStats = await this.loginRepository
      .createQueryBuilder('login')
      .select([
        'login.login_type',
        'login.result',
        'COUNT(*) as count',
      ])
      .where('login.created_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('login.login_type, login.result')
      .getRawMany();

    const topUsers = await this.auditRepository
      .createQueryBuilder('audit')
      .leftJoin('audit.user', 'user')
      .select([
        'user.username',
        'COUNT(*) as action_count',
      ])
      .where('audit.created_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('audit.user_id')
      .orderBy('action_count', 'DESC')
      .limit(10)
      .getRawMany();

    const topIPs = await this.loginRepository
      .createQueryBuilder('login')
      .select([
        'login.ip_address',
        'COUNT(*) as login_count',
      ])
      .where('login.created_at BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('login.ip_address')
      .orderBy('login_count', 'DESC')
      .limit(10)
      .getRawMany();

    return {
      auditStats,
      loginStats,
      topUsers,
      topIPs,
    };
  }

  async getUserActivity(userId: number, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [auditLogs, loginLogs] = await Promise.all([
      this.auditRepository.find({
        where: {
          user_id: userId,
          created_at: Between(startDate, new Date()),
        },
        order: { created_at: 'DESC' },
        take: 100,
      }),
      this.loginRepository.find({
        where: {
          user_id: userId,
          created_at: Between(startDate, new Date()),
        },
        order: { created_at: 'DESC' },
        take: 50,
      }),
    ]);

    return {
      auditLogs,
      loginLogs,
      summary: {
        totalActions: auditLogs.length,
        totalLogins: loginLogs.length,
        successfulLogins: loginLogs.filter(log => log.result === 'success').length,
        failedLogins: loginLogs.filter(log => log.result === 'failure').length,
      },
    };
  }

  private shouldLog(action: string, config: any): boolean {
    if (!config) return true;

    // 如果配置为记录所有操作
    if (config.log_all_actions) return true;

    // 如果配置为不记录读取操作
    if (!config.log_read_actions && action.includes('read')) {
      return false;
    }

    return true;
  }

  private filterSensitiveData(data: any, config: any): any {
    if (!config?.sensitive_fields) return data;

    const sensitiveFields = config.sensitive_fields;
    const filtered = { ...data };

    // 过滤敏感字段
    if (filtered.old_values) {
      filtered.old_values = this.removeSensitiveFields(filtered.old_values, sensitiveFields);
    }

    if (filtered.new_values) {
      filtered.new_values = this.removeSensitiveFields(filtered.new_values, sensitiveFields);
    }

    return filtered;
  }

  private removeSensitiveFields(obj: any, sensitiveFields: string[]): any {
    if (!obj || typeof obj !== 'object') return obj;

    const filtered = { ...obj };
    
    for (const field of sensitiveFields) {
      if (field in filtered) {
        filtered[field] = '[FILTERED]';
      }
    }

    return filtered;
  }

  private async detectSuspiciousLogin(loginData: any) {
    // 检测暴力破解攻击
    if (loginData.result === 'failure') {
      const recentFailures = await this.loginRepository.count({
        where: {
          ip_address: loginData.ip_address,
          result: 'failure',
          created_at: Between(
            new Date(Date.now() - 15 * 60 * 1000), // 15分钟内
            new Date()
          ),
        },
      });

      if (recentFailures >= 5) {
        // 触发安全事件
        this.logger.warn(`检测到可疑登录活动: IP ${loginData.ip_address} 在15分钟内失败登录 ${recentFailures} 次`);
        // 这里可以触发安全事件记录或通知
      }
    }

    // 检测异常登录位置
    if (loginData.result === 'success' && loginData.user_id) {
      const recentLogins = await this.loginRepository.find({
        where: {
          user_id: loginData.user_id,
          result: 'success',
          created_at: Between(
            new Date(Date.now() - 24 * 60 * 60 * 1000), // 24小时内
            new Date()
          ),
        },
        order: { created_at: 'DESC' },
        take: 5,
      });

      // 简单的异常检测：如果IP地址完全不同
      const uniqueIPs = new Set(recentLogins.map(log => log.ip_address));
      if (uniqueIPs.size > 3) {
        this.logger.warn(`用户 ${loginData.user_id} 在24小时内从 ${uniqueIPs.size} 个不同IP登录`);
      }
    }
  }

  async exportAuditLogs(filters: any, format: 'csv' | 'json' = 'csv') {
    const { logs } = await this.getAuditLogs({ ...filters, limit: 10000 });
    
    if (format === 'json') {
      return JSON.stringify(logs, null, 2);
    }

    // CSV格式
    const headers = [
      'ID', '用户ID', '操作', '资源类型', '资源ID', 
      '结果', 'IP地址', '创建时间'
    ];

    const csvData = logs.map(log => [
      log.id,
      log.user_id || '',
      log.action,
      log.resource_type,
      log.resource_id || '',
      log.result,
      log.ip_address || '',
      log.created_at.toISOString(),
    ]);

    return [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  }
}
