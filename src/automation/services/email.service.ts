import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

import { EmailConfig } from '../entities/email-config.entity';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporters: Map<number, Transporter> = new Map();
  private defaultTransporter: Transporter;

  constructor(
    @InjectRepository(EmailConfig)
    private emailConfigRepository: Repository<EmailConfig>,
  ) {
    this.initializeTransporters();
  }

  private async initializeTransporters() {
    try {
      const configs = await this.emailConfigRepository.find({
        where: { is_active: true },
      });

      for (const config of configs) {
        const transporter = await this.createTransporter(config);
        this.transporters.set(config.id, transporter);

        if (config.is_default) {
          this.defaultTransporter = transporter;
        }
      }

      if (!this.defaultTransporter && this.transporters.size > 0) {
        this.defaultTransporter = this.transporters.values().next().value;
      }

      this.logger.log(`初始化了 ${this.transporters.size} 个邮件传输器`);

    } catch (error) {
      this.logger.error('初始化邮件传输器失败', error);
    }
  }

  private async createTransporter(config: EmailConfig): Promise<Transporter> {
    const transporterConfig = {
      host: config.smtp_host,
      port: config.smtp_port,
      secure: config.smtp_secure,
      auth: {
        user: config.smtp_user,
        pass: config.smtp_password,
      },
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
    };

    const transporter = nodemailer.createTransporter(transporterConfig);

    // 验证连接
    try {
      await transporter.verify();
      this.logger.log(`邮件配置 ${config.name} 连接验证成功`);
    } catch (error) {
      this.logger.error(`邮件配置 ${config.name} 连接验证失败`, error);
      throw error;
    }

    return transporter;
  }

  async sendEmail(data: {
    to: string | string[];
    subject: string;
    content: string;
    isHtml?: boolean;
    from?: string;
    cc?: string | string[];
    bcc?: string | string[];
    attachments?: any[];
    configId?: number;
  }): Promise<boolean> {
    try {
      const transporter = this.getTransporter(data.configId);
      if (!transporter) {
        throw new Error('没有可用的邮件传输器');
      }

      const config = await this.getEmailConfig(data.configId);
      
      // 检查发送限制
      if (config && !(await this.checkSendingLimits(config))) {
        throw new Error('超过发送限制');
      }

      const mailOptions = {
        from: data.from || (config ? `${config.from_name} <${config.from_email}>` : undefined),
        to: Array.isArray(data.to) ? data.to.join(', ') : data.to,
        subject: data.subject,
        [data.isHtml ? 'html' : 'text']: data.content,
        cc: data.cc ? (Array.isArray(data.cc) ? data.cc.join(', ') : data.cc) : undefined,
        bcc: data.bcc ? (Array.isArray(data.bcc) ? data.bcc.join(', ') : data.bcc) : undefined,
        attachments: data.attachments,
      };

      const result = await transporter.sendMail(mailOptions);
      
      this.logger.log(`邮件发送成功: ${result.messageId}`);
      
      // 更新发送统计
      if (config) {
        await this.updateSendingStats(config);
      }

      return true;

    } catch (error) {
      this.logger.error('邮件发送失败', error);
      return false;
    }
  }

  async sendBulkEmail(data: {
    recipients: Array<{
      to: string;
      subject: string;
      content: string;
      variables?: any;
    }>;
    isHtml?: boolean;
    configId?: number;
    batchSize?: number;
  }): Promise<{ success: number; failed: number; errors: string[] }> {
    const { recipients, isHtml = true, configId, batchSize = 10 } = data;
    const results = { success: 0, failed: 0, errors: [] };

    // 分批发送
    for (let i = 0; i < recipients.length; i += batchSize) {
      const batch = recipients.slice(i, i + batchSize);
      
      const promises = batch.map(async (recipient) => {
        try {
          const success = await this.sendEmail({
            to: recipient.to,
            subject: recipient.subject,
            content: recipient.content,
            isHtml,
            configId,
          });

          if (success) {
            results.success++;
          } else {
            results.failed++;
            results.errors.push(`发送到 ${recipient.to} 失败`);
          }
        } catch (error) {
          results.failed++;
          results.errors.push(`发送到 ${recipient.to} 失败: ${error.message}`);
        }
      });

      await Promise.all(promises);

      // 批次间延迟，避免过快发送
      if (i + batchSize < recipients.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    this.logger.log(`批量邮件发送完成: 成功 ${results.success}, 失败 ${results.failed}`);
    return results;
  }

  async testEmailConfig(configId: number): Promise<boolean> {
    try {
      const config = await this.emailConfigRepository.findOne({
        where: { id: configId },
      });

      if (!config) {
        throw new Error('邮件配置不存在');
      }

      const transporter = await this.createTransporter(config);
      
      // 发送测试邮件
      const testResult = await transporter.sendMail({
        from: `${config.from_name} <${config.from_email}>`,
        to: config.from_email,
        subject: '邮件配置测试',
        html: `
          <h2>邮件配置测试</h2>
          <p>这是一封测试邮件，用于验证邮件配置是否正常工作。</p>
          <p>配置名称: ${config.name}</p>
          <p>SMTP服务器: ${config.smtp_host}:${config.smtp_port}</p>
          <p>发送时间: ${new Date().toLocaleString('zh-CN')}</p>
        `,
      });

      this.logger.log(`测试邮件发送成功: ${testResult.messageId}`);
      return true;

    } catch (error) {
      this.logger.error('测试邮件发送失败', error);
      return false;
    }
  }

  async createEmailConfig(data: {
    name: string;
    smtp_host: string;
    smtp_port: number;
    smtp_secure: boolean;
    smtp_user: string;
    smtp_password: string;
    from_email: string;
    from_name?: string;
    is_default?: boolean;
    daily_limit?: number;
    hourly_limit?: number;
  }) {
    // 如果设置为默认，先取消其他默认配置
    if (data.is_default) {
      await this.emailConfigRepository.update(
        { is_default: true },
        { is_default: false }
      );
    }

    const config = this.emailConfigRepository.create(data);
    const savedConfig = await this.emailConfigRepository.save(config);

    // 创建并缓存传输器
    try {
      const transporter = await this.createTransporter(savedConfig);
      this.transporters.set(savedConfig.id, transporter);

      if (savedConfig.is_default) {
        this.defaultTransporter = transporter;
      }
    } catch (error) {
      this.logger.error(`创建传输器失败: ${savedConfig.name}`, error);
    }

    return savedConfig;
  }

  async updateEmailConfig(id: number, data: Partial<EmailConfig>) {
    const config = await this.emailConfigRepository.findOne({
      where: { id },
    });

    if (!config) {
      throw new Error('邮件配置不存在');
    }

    // 如果设置为默认，先取消其他默认配置
    if (data.is_default) {
      await this.emailConfigRepository.update(
        { is_default: true, id: { $ne: id } as any },
        { is_default: false }
      );
    }

    Object.assign(config, data);
    const updatedConfig = await this.emailConfigRepository.save(config);

    // 重新创建传输器
    try {
      const transporter = await this.createTransporter(updatedConfig);
      this.transporters.set(updatedConfig.id, transporter);

      if (updatedConfig.is_default) {
        this.defaultTransporter = transporter;
      }
    } catch (error) {
      this.logger.error(`更新传输器失败: ${updatedConfig.name}`, error);
    }

    return updatedConfig;
  }

  async deleteEmailConfig(id: number) {
    const config = await this.emailConfigRepository.findOne({
      where: { id },
    });

    if (!config) {
      throw new Error('邮件配置不存在');
    }

    // 关闭传输器连接
    const transporter = this.transporters.get(id);
    if (transporter) {
      transporter.close();
      this.transporters.delete(id);
    }

    // 如果删除的是默认配置，设置新的默认配置
    if (config.is_default) {
      const newDefault = await this.emailConfigRepository.findOne({
        where: { id: { $ne: id } as any, is_active: true },
      });

      if (newDefault) {
        newDefault.is_default = true;
        await this.emailConfigRepository.save(newDefault);
        this.defaultTransporter = this.transporters.get(newDefault.id);
      }
    }

    await this.emailConfigRepository.remove(config);
  }

  async getEmailConfigs() {
    return await this.emailConfigRepository.find({
      order: { is_default: 'DESC', created_at: 'DESC' },
    });
  }

  async getEmailConfig(id?: number) {
    if (id) {
      return await this.emailConfigRepository.findOne({
        where: { id },
      });
    }

    return await this.emailConfigRepository.findOne({
      where: { is_default: true, is_active: true },
    });
  }

  private getTransporter(configId?: number): Transporter {
    if (configId) {
      return this.transporters.get(configId);
    }
    return this.defaultTransporter;
  }

  private async checkSendingLimits(config: EmailConfig): Promise<boolean> {
    // 检查每日限制
    if (config.daily_limit > 0) {
      const today = new Date().toISOString().split('T')[0];
      const dailyCount = await this.getSendingCount(config.id, 'daily', today);
      if (dailyCount >= config.daily_limit) {
        return false;
      }
    }

    // 检查每小时限制
    if (config.hourly_limit > 0) {
      const currentHour = new Date().toISOString().substring(0, 13);
      const hourlyCount = await this.getSendingCount(config.id, 'hourly', currentHour);
      if (hourlyCount >= config.hourly_limit) {
        return false;
      }
    }

    return true;
  }

  private async getSendingCount(configId: number, period: 'daily' | 'hourly', timeKey: string): Promise<number> {
    // 这里应该从缓存或数据库获取发送计数
    // 暂时返回0，实际项目中需要实现
    return 0;
  }

  private async updateSendingStats(config: EmailConfig) {
    // 这里应该更新发送统计
    // 可以使用Redis或数据库记录发送次数
    const today = new Date().toISOString().split('T')[0];
    const currentHour = new Date().toISOString().substring(0, 13);
    
    // 实际项目中需要实现统计逻辑
    this.logger.debug(`更新邮件发送统计: ${config.name}`);
  }

  async getEmailStats(configId?: number, days: number = 7) {
    // 获取邮件发送统计
    // 这里应该从统计表或缓存获取数据
    return {
      totalSent: 0,
      totalFailed: 0,
      dailyStats: [],
      hourlyStats: [],
    };
  }

  // 邮件模板相关方法
  async renderEmailTemplate(template: string, variables: any): Promise<string> {
    // 简单的模板渲染，实际项目中可以使用更强大的模板引擎
    let rendered = template;
    
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      rendered = rendered.replace(regex, String(value));
    }

    return rendered;
  }

  async validateEmailAddress(email: string): Promise<boolean> {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  async validateEmailAddresses(emails: string[]): Promise<{ valid: string[]; invalid: string[] }> {
    const valid = [];
    const invalid = [];

    for (const email of emails) {
      if (await this.validateEmailAddress(email)) {
        valid.push(email);
      } else {
        invalid.push(email);
      }
    }

    return { valid, invalid };
  }
}
