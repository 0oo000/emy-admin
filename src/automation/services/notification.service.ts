import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

import { NotificationTemplate } from '../entities/notification-template.entity';
import { NotificationRule } from '../entities/notification-rule.entity';
import { NotificationQueue } from '../entities/notification-queue.entity';
import { NotificationStats } from '../entities/notification-stats.entity';

import { EmailService } from './email.service';
import { SmsService } from './sms.service';
import { WebhookService } from './webhook.service';
import { TelegramService } from './telegram.service';
import { TemplateService } from './template.service';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(NotificationTemplate)
    private templateRepository: Repository<NotificationTemplate>,
    @InjectRepository(NotificationRule)
    private ruleRepository: Repository<NotificationRule>,
    @InjectRepository(NotificationQueue)
    private queueRepository: Repository<NotificationQueue>,
    @InjectRepository(NotificationStats)
    private statsRepository: Repository<NotificationStats>,
    @InjectQueue('notifications')
    private notificationQueue: Queue,
    private emailService: EmailService,
    private smsService: SmsService,
    private webhookService: WebhookService,
    private telegramService: TelegramService,
    private templateService: TemplateService,
  ) {}

  async sendNotification(data: {
    event_type: string;
    event_data: any;
    user_id?: number;
    recipients?: string[];
    template_id?: number;
    priority?: 'low' | 'normal' | 'high' | 'urgent';
    delivery_methods?: string[];
    scheduled_at?: Date;
  }) {
    try {
      // 如果指定了模板，直接发送
      if (data.template_id) {
        return await this.sendDirectNotification(data);
      }

      // 根据事件类型查找匹配的规则
      const rules = await this.findMatchingRules(data.event_type, data.event_data);
      
      for (const rule of rules) {
        // 检查冷却时间
        if (await this.isInCooldown(rule, data.event_data)) {
          this.logger.debug(`规则 ${rule.name} 在冷却期内，跳过发送`);
          continue;
        }

        // 检查频率限制
        if (await this.exceedsRateLimit(rule)) {
          this.logger.warn(`规则 ${rule.name} 超过频率限制，跳过发送`);
          continue;
        }

        await this.processNotificationRule(rule, data);
      }

    } catch (error) {
      this.logger.error('发送通知失败', error);
      throw error;
    }
  }

  async sendDirectNotification(data: {
    template_id: number;
    recipients: string[];
    variables?: any;
    priority?: 'low' | 'normal' | 'high' | 'urgent';
    delivery_methods?: string[];
    scheduled_at?: Date;
  }) {
    const template = await this.templateRepository.findOne({
      where: { id: data.template_id, is_active: true },
    });

    if (!template) {
      throw new Error('通知模板不存在或已禁用');
    }

    const notifications = [];

    for (const recipient of data.recipients) {
      const deliveryMethods = data.delivery_methods || [template.template_type];
      
      for (const method of deliveryMethods) {
        const notification = this.queueRepository.create({
          template_id: data.template_id,
          recipient_type: this.getRecipientType(recipient),
          recipient_address: recipient,
          delivery_method: method as any,
          subject: await this.templateService.render(template.subject_template, data.variables),
          content: await this.templateService.render(template.content_template, data.variables),
          variables: data.variables,
          priority: data.priority || 'normal',
          scheduled_at: data.scheduled_at || new Date(),
        });

        notifications.push(notification);
      }
    }

    const savedNotifications = await this.queueRepository.save(notifications);

    // 添加到队列处理
    for (const notification of savedNotifications) {
      await this.addToQueue(notification);
    }

    return savedNotifications;
  }

  async processNotificationRule(rule: NotificationRule, eventData: any) {
    const template = await this.templateRepository.findOne({
      where: { id: rule.template_id },
    });

    if (!template) {
      this.logger.error(`规则 ${rule.name} 的模板不存在`);
      return;
    }

    // 解析收件人
    const recipients = await this.resolveRecipients(rule.recipients, eventData);
    
    // 渲染模板
    const variables = { ...eventData.event_data, ...eventData };
    const subject = await this.templateService.render(template.subject_template, variables);
    const content = await this.templateService.render(template.content_template, variables);

    const notifications = [];

    for (const recipient of recipients) {
      for (const method of rule.delivery_methods) {
        const notification = this.queueRepository.create({
          rule_id: rule.id,
          template_id: rule.template_id,
          recipient_type: this.getRecipientType(recipient),
          recipient_address: recipient,
          delivery_method: method as any,
          subject,
          content,
          variables,
          priority: rule.priority,
          scheduled_at: new Date(),
        });

        notifications.push(notification);
      }
    }

    const savedNotifications = await this.queueRepository.save(notifications);

    // 添加到队列处理
    for (const notification of savedNotifications) {
      await this.addToQueue(notification);
    }
  }

  async processNotificationQueue(notificationId: number) {
    const notification = await this.queueRepository.findOne({
      where: { id: notificationId },
    });

    if (!notification || notification.status !== 'pending') {
      return;
    }

    try {
      notification.status = 'processing';
      await this.queueRepository.save(notification);

      let success = false;

      switch (notification.delivery_method) {
        case 'email':
          success = await this.emailService.sendEmail({
            to: notification.recipient_address,
            subject: notification.subject,
            content: notification.content,
            isHtml: true,
          });
          break;

        case 'sms':
          success = await this.smsService.sendSms({
            to: notification.recipient_address,
            content: notification.content,
          });
          break;

        case 'webhook':
          success = await this.webhookService.sendWebhook({
            url: notification.recipient_address,
            data: {
              subject: notification.subject,
              content: notification.content,
              variables: notification.variables,
            },
          });
          break;

        case 'telegram':
          success = await this.telegramService.sendMessage({
            chatId: notification.recipient_address,
            message: notification.content,
          });
          break;

        default:
          throw new Error(`不支持的发送方式: ${notification.delivery_method}`);
      }

      if (success) {
        notification.status = 'sent';
        notification.sent_at = new Date();
      } else {
        throw new Error('发送失败');
      }

    } catch (error) {
      this.logger.error(`通知发送失败: ${notificationId}`, error);
      
      notification.status = 'failed';
      notification.error_message = error.message;
      notification.retry_count += 1;

      // 如果还有重试次数，重新加入队列
      if (notification.retry_count < notification.max_retries) {
        notification.status = 'pending';
        notification.scheduled_at = new Date(Date.now() + Math.pow(2, notification.retry_count) * 60000); // 指数退避
        await this.addToQueue(notification);
      }
    }

    await this.queueRepository.save(notification);
    await this.updateStats(notification);
  }

  private async findMatchingRules(eventType: string, eventData: any): Promise<NotificationRule[]> {
    const rules = await this.ruleRepository.find({
      where: { event_type: eventType, is_active: true },
      relations: ['template'],
    });

    // 过滤满足条件的规则
    return rules.filter(rule => this.evaluateConditions(rule.conditions, eventData));
  }

  private evaluateConditions(conditions: any, eventData: any): boolean {
    if (!conditions || Object.keys(conditions).length === 0) {
      return true;
    }

    // 简单的条件评估逻辑
    for (const [key, value] of Object.entries(conditions)) {
      if (eventData[key] !== value) {
        return false;
      }
    }

    return true;
  }

  private async isInCooldown(rule: NotificationRule, eventData: any): Promise<boolean> {
    if (!rule.cooldown_minutes || rule.cooldown_minutes <= 0) {
      return false;
    }

    const cutoffTime = new Date(Date.now() - rule.cooldown_minutes * 60000);
    
    const recentNotification = await this.queueRepository.findOne({
      where: {
        rule_id: rule.id,
        created_at: cutoffTime,
      },
      order: { created_at: 'DESC' },
    });

    return !!recentNotification;
  }

  private async exceedsRateLimit(rule: NotificationRule): Promise<boolean> {
    if (!rule.max_per_hour || rule.max_per_hour <= 0) {
      return false;
    }

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    
    const count = await this.queueRepository.count({
      where: {
        rule_id: rule.id,
        created_at: oneHourAgo,
      },
    });

    return count >= rule.max_per_hour;
  }

  private async resolveRecipients(recipients: string[], eventData: any): Promise<string[]> {
    const resolved = [];

    for (const recipient of recipients) {
      if (recipient === 'user' && eventData.user_id) {
        // 从用户ID获取邮箱
        const user = await this.getUserById(eventData.user_id);
        if (user?.email) {
          resolved.push(user.email);
        }
      } else if (recipient.includes('@')) {
        // 直接的邮箱地址
        resolved.push(recipient);
      } else if (recipient.startsWith('role:')) {
        // 角色用户
        const roleName = recipient.substring(5);
        const roleUsers = await this.getUsersByRole(roleName);
        resolved.push(...roleUsers.map(u => u.email).filter(Boolean));
      } else {
        resolved.push(recipient);
      }
    }

    return [...new Set(resolved)]; // 去重
  }

  private getRecipientType(recipient: string): 'user' | 'email' | 'phone' | 'webhook' | 'telegram' {
    if (recipient.includes('@')) return 'email';
    if (recipient.startsWith('+') || /^\d+$/.test(recipient)) return 'phone';
    if (recipient.startsWith('http')) return 'webhook';
    if (recipient.startsWith('@') || /^\d+$/.test(recipient)) return 'telegram';
    return 'user';
  }

  private async addToQueue(notification: NotificationQueue) {
    const delay = Math.max(0, notification.scheduled_at.getTime() - Date.now());
    
    await this.notificationQueue.add(
      'send-notification',
      { notificationId: notification.id },
      {
        delay,
        priority: this.getPriority(notification.priority),
        attempts: notification.max_retries + 1,
        backoff: {
          type: 'exponential',
          delay: 60000, // 1分钟
        },
      }
    );
  }

  private getPriority(priority: string): number {
    const priorities = {
      'low': 1,
      'normal': 5,
      'high': 10,
      'urgent': 20,
    };
    return priorities[priority] || 5;
  }

  private async updateStats(notification: NotificationQueue) {
    const today = new Date().toISOString().split('T')[0];
    
    let stats = await this.statsRepository.findOne({
      where: {
        stat_date: today as any,
        delivery_method: notification.delivery_method,
      },
    });

    if (!stats) {
      stats = this.statsRepository.create({
        stat_date: today as any,
        delivery_method: notification.delivery_method,
      });
    }

    if (notification.status === 'sent') {
      stats.total_sent += 1;
      if (notification.sent_at && notification.created_at) {
        const deliveryTime = notification.sent_at.getTime() - notification.created_at.getTime();
        stats.avg_delivery_time_ms = Math.round(
          (stats.avg_delivery_time_ms * (stats.total_sent - 1) + deliveryTime) / stats.total_sent
        );
      }
    } else if (notification.status === 'failed') {
      stats.total_failed += 1;
    } else if (notification.status === 'pending') {
      stats.total_pending += 1;
    }

    await this.statsRepository.save(stats);
  }

  private async getUserById(userId: number): Promise<any> {
    // 这里应该调用用户服务获取用户信息
    // 暂时返回模拟数据
    return { id: userId, email: `user${userId}@example.com` };
  }

  private async getUsersByRole(roleName: string): Promise<any[]> {
    // 这里应该调用用户服务获取角色用户
    // 暂时返回模拟数据
    return [{ id: 1, email: 'admin@example.com' }];
  }

  // 公共API方法
  async getNotificationQueue(filters: {
    status?: string;
    delivery_method?: string;
    priority?: string;
    page?: number;
    limit?: number;
  }) {
    const {
      status,
      delivery_method,
      priority,
      page = 1,
      limit = 50,
    } = filters;

    const where: any = {};
    if (status) where.status = status;
    if (delivery_method) where.delivery_method = delivery_method;
    if (priority) where.priority = priority;

    const [notifications, total] = await this.queueRepository.findAndCount({
      where,
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['template', 'rule'],
    });

    return {
      notifications,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getNotificationStats(days: number = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const stats = await this.statsRepository.find({
      where: {
        stat_date: startDate as any,
      },
      order: { stat_date: 'DESC' },
    });

    return stats;
  }

  async retryFailedNotification(notificationId: number) {
    const notification = await this.queueRepository.findOne({
      where: { id: notificationId, status: 'failed' },
    });

    if (!notification) {
      throw new Error('通知不存在或状态不正确');
    }

    notification.status = 'pending';
    notification.retry_count = 0;
    notification.error_message = null;
    notification.scheduled_at = new Date();

    await this.queueRepository.save(notification);
    await this.addToQueue(notification);

    return notification;
  }

  async cancelNotification(notificationId: number) {
    const notification = await this.queueRepository.findOne({
      where: { id: notificationId, status: 'pending' },
    });

    if (!notification) {
      throw new Error('通知不存在或无法取消');
    }

    notification.status = 'cancelled';
    await this.queueRepository.save(notification);

    return notification;
  }
}
