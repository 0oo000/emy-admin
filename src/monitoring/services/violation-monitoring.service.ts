import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';

import { PlaybackViolation } from '../entities/playback-violation.entity';
import { ViolationRule } from '../entities/violation-rule.entity';
import { EmbyAccount } from '../../emby-accounts/emby-accounts.entity';
import { User } from '../../users/users.entity';
import { AlertService } from './alert.service';

@Injectable()
export class ViolationMonitoringService {
  private readonly logger = new Logger(ViolationMonitoringService.name);

  constructor(
    @InjectRepository(PlaybackViolation)
    private violationRepository: Repository<PlaybackViolation>,
    @InjectRepository(ViolationRule)
    private ruleRepository: Repository<ViolationRule>,
    @InjectRepository(EmbyAccount)
    private embyAccountRepository: Repository<EmbyAccount>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private alertService: AlertService,
  ) {}

  // 每5分钟检查一次违规行为
  @Cron('*/5 * * * *')
  async checkViolations() {
    this.logger.log('开始检查播放违规行为');
    
    const rules = await this.ruleRepository.find({
      where: { is_active: true },
    });

    for (const rule of rules) {
      await this.checkViolationByRule(rule);
    }
  }

  async checkViolationByRule(rule: ViolationRule) {
    try {
      switch (rule.violation_type) {
        case 'concurrent_streams':
          await this.checkConcurrentStreams(rule);
          break;
        case 'device_limit':
          await this.checkDeviceLimit(rule);
          break;
        case 'bandwidth_abuse':
          await this.checkBandwidthAbuse(rule);
          break;
        case 'suspicious_activity':
          await this.checkSuspiciousActivity(rule);
          break;
        case 'geo_restriction':
          await this.checkGeoRestriction(rule);
          break;
      }
    } catch (error) {
      this.logger.error(`检查违规规则失败: ${rule.violation_type}`, error);
    }
  }

  async checkConcurrentStreams(rule: ViolationRule) {
    // 模拟检查并发流数量
    // 实际实现需要调用Emby API获取当前播放会话
    const maxStreams = rule.threshold_value['max_streams'] || 3;
    
    // 这里应该调用Emby API获取当前活跃会话
    // 暂时模拟一些违规数据
    const mockViolations = [
      {
        user_id: 1,
        emby_account_id: 1,
        details: {
          current_streams: 5,
          max_allowed: maxStreams,
          sessions: ['session1', 'session2', 'session3', 'session4', 'session5'],
        },
        ip_address: '192.168.1.100',
        user_agent: 'Emby Theater/4.7.0.0',
      },
    ];

    for (const violationData of mockViolations) {
      await this.recordViolation({
        ...violationData,
        violation_type: 'concurrent_streams',
        severity: violationData.details.current_streams > maxStreams + 2 ? 'major' : 'warning',
      });

      if (rule.auto_execute) {
        await this.executeAction(violationData.user_id, rule.action, rule.violation_type);
      }
    }
  }

  async checkDeviceLimit(rule: ViolationRule) {
    const maxDevices = rule.threshold_value['max_devices'] || 5;
    
    // 检查每个用户的设备数量
    const users = await this.userRepository.find({
      relations: ['embyAccounts'],
    });

    for (const user of users) {
      // 这里应该调用Emby API获取用户的设备列表
      // 暂时模拟检查
      const deviceCount = Math.floor(Math.random() * 8); // 模拟设备数量
      
      if (deviceCount > maxDevices) {
        await this.recordViolation({
          user_id: user.id,
          emby_account_id: user.embyAccounts?.[0]?.id,
          violation_type: 'device_limit',
          severity: deviceCount > maxDevices + 2 ? 'major' : 'warning',
          details: {
            device_count: deviceCount,
            max_allowed: maxDevices,
          },
        });

        if (rule.auto_execute) {
          await this.executeAction(user.id, rule.action, rule.violation_type);
        }
      }
    }
  }

  async checkBandwidthAbuse(rule: ViolationRule) {
    const maxBandwidth = rule.threshold_value['max_bandwidth_mbps'] || 100;
    
    // 这里应该检查用户的带宽使用情况
    // 暂时模拟一些数据
    const mockHighBandwidthUsers = [
      {
        user_id: 2,
        emby_account_id: 2,
        bandwidth_mbps: 150,
        ip_address: '192.168.1.101',
      },
    ];

    for (const userData of mockHighBandwidthUsers) {
      if (userData.bandwidth_mbps > maxBandwidth) {
        await this.recordViolation({
          ...userData,
          violation_type: 'bandwidth_abuse',
          severity: userData.bandwidth_mbps > maxBandwidth * 1.5 ? 'major' : 'warning',
          details: {
            bandwidth_mbps: userData.bandwidth_mbps,
            max_allowed: maxBandwidth,
          },
        });

        if (rule.auto_execute) {
          await this.executeAction(userData.user_id, rule.action, rule.violation_type);
        }
      }
    }
  }

  async checkSuspiciousActivity(rule: ViolationRule) {
    const maxLoginAttempts = rule.threshold_value['login_attempts'] || 10;
    const timeWindow = rule.time_window_minutes || 30;
    
    // 检查可疑登录活动
    // 这里应该检查登录日志
    // 暂时模拟一些可疑活动
  }

  async checkGeoRestriction(rule: ViolationRule) {
    // 检查地理位置限制违规
    // 这里应该检查用户的IP地址是否在允许的地理区域内
  }

  async recordViolation(violationData: any): Promise<PlaybackViolation> {
    // 检查是否已经存在相同的违规记录（避免重复记录）
    const existingViolation = await this.violationRepository.findOne({
      where: {
        user_id: violationData.user_id,
        violation_type: violationData.violation_type,
        created_at: new Date(Date.now() - 5 * 60 * 1000), // 5分钟内
      },
    });

    if (existingViolation) {
      return existingViolation;
    }

    const violation = this.violationRepository.create({
      ...violationData,
      created_at: new Date(),
    });

    const savedViolation = await this.violationRepository.save(violation);

    // 发送告警
    await this.alertService.createAlert({
      alert_type: 'user_violation',
      severity: violationData.severity,
      title: `检测到${violationData.violation_type}违规行为`,
      message: `用户 ${violationData.user_id} 违反了${violationData.violation_type}规则`,
      source_type: 'violation',
      source_id: savedViolation.id.toString(),
      metadata: violationData.details,
    });

    return savedViolation;
  }

  async executeAction(userId: number, action: string, violationType: string) {
    try {
      switch (action) {
        case 'warning':
          await this.sendWarning(userId, violationType);
          break;
        case 'temporary_suspend':
          await this.temporarySuspend(userId, violationType);
          break;
        case 'permanent_suspend':
          await this.permanentSuspend(userId, violationType);
          break;
        case 'account_termination':
          await this.terminateAccount(userId, violationType);
          break;
      }

      this.logger.log(`执行违规处理动作: ${action} for user ${userId}`);
    } catch (error) {
      this.logger.error(`执行违规处理动作失败: ${action}`, error);
    }
  }

  async sendWarning(userId: number, violationType: string) {
    // 发送警告通知
    // 这里应该发送邮件或站内消息
    this.logger.log(`发送警告给用户 ${userId}: ${violationType}`);
  }

  async temporarySuspend(userId: number, violationType: string) {
    // 临时暂停用户账户
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (user) {
      user.status = 'suspended';
      await this.userRepository.save(user);
      
      // 暂停相关的Emby账户
      await this.embyAccountRepository.update(
        { user_id: userId },
        { status: 'suspended' }
      );
    }
  }

  async permanentSuspend(userId: number, violationType: string) {
    // 永久暂停用户账户
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (user) {
      user.status = 'banned';
      await this.userRepository.save(user);
      
      // 禁用相关的Emby账户
      await this.embyAccountRepository.update(
        { user_id: userId },
        { status: 'banned' }
      );
    }
  }

  async terminateAccount(userId: number, violationType: string) {
    // 终止用户账户
    await this.permanentSuspend(userId, violationType);
    // 可以添加更严格的处理，如删除数据等
  }

  async getViolations(page: number = 1, limit: number = 20, filters: any = {}) {
    const where: any = {};
    if (filters.user_id) where.user_id = filters.user_id;
    if (filters.violation_type) where.violation_type = filters.violation_type;
    if (filters.severity) where.severity = filters.severity;

    const [violations, total] = await this.violationRepository.findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['user', 'embyAccount'],
    });

    return {
      violations,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getViolationRules() {
    return await this.ruleRepository.find({
      order: { violation_type: 'ASC' },
    });
  }

  async updateViolationRule(id: number, updateData: Partial<ViolationRule>) {
    const rule = await this.ruleRepository.findOne({ where: { id } });
    if (!rule) {
      throw new Error('违规规则不存在');
    }

    Object.assign(rule, updateData);
    return await this.ruleRepository.save(rule);
  }
}
