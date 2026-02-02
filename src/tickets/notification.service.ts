import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly configService: ConfigService,
  ) {
    this.initializeEmailTransporter();
  }

  private initializeEmailTransporter(): void {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT'),
      secure: this.configService.get<boolean>('SMTP_SECURE'),
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    });
  }

  async sendTicketCreatedNotification(ticketId: number, userId: number, assignedTo?: number): Promise<void> {
    try {
      const knex = this.databaseService.getKnex();

      // 获取工单和用户信息
      const ticket = await knex('tickets')
        .select([
          'tickets.*',
          'users.email as user_email',
          'users.username as username'
        ])
        .leftJoin('users', 'tickets.user_id', 'users.id')
        .where('tickets.id', ticketId)
        .first();

      if (!ticket) {
        this.logger.error(`工单 ${ticketId} 不存在`);
        return;
      }

      // 发送给用户的确认邮件
      await this.sendEmailToUser(ticket.user_email, {
        subject: `工单创建确认 - ${ticket.ticket_number}`,
        template: 'ticket_created_user',
        data: {
          username: ticket.username || ticket.user_email,
          ticketNumber: ticket.ticket_number,
          subject: ticket.subject,
          description: ticket.description,
          priority: ticket.priority,
          category: ticket.category,
          ticketUrl: `${this.configService.get('FRONTEND_URL')}/tickets/${ticketId}`
        }
      });

      // 如果有分配的管理员，发送通知邮件
      if (assignedTo) {
        const admin = await knex('users').where('id', assignedTo).first();
        if (admin && admin.email) {
          await this.sendEmailToAdmin(admin.email, {
            subject: `新工单分配 - ${ticket.ticket_number}`,
            template: 'ticket_assigned_admin',
            data: {
              adminName: admin.username || admin.email,
              ticketNumber: ticket.ticket_number,
              userEmail: ticket.user_email,
              subject: ticket.subject,
              priority: ticket.priority,
              category: ticket.category,
              ticketUrl: `${this.configService.get('FRONTEND_URL')}/admin/tickets/${ticketId}`
            }
          });
        }
      }

      // 记录通知日志
      await this.logNotification({
        type: 'ticket_created',
        recipient_id: userId,
        ticket_id: ticketId,
        status: 'sent'
      });

    } catch (error) {
      this.logger.error(`发送工单创建通知失败: ${error.message}`);
      await this.logNotification({
        type: 'ticket_created',
        recipient_id: userId,
        ticket_id: ticketId,
        status: 'failed',
        error_message: error.message
      });
    }
  }

  async sendTicketReplyNotification(ticketId: number, userId: number): Promise<void> {
    try {
      const knex = this.databaseService.getKnex();

      const ticket = await knex('tickets')
        .select([
          'tickets.*',
          'users.email as user_email',
          'users.username as username'
        ])
        .leftJoin('users', 'tickets.user_id', 'users.id')
        .where('tickets.id', ticketId)
        .first();

      if (!ticket) {
        return;
      }

      // 获取最新回复
      const lastMessage = await knex('ticket_messages')
        .where('ticket_id', ticketId)
        .where('sender_type', 'admin')
        .orderBy('created_at', 'desc')
        .first();

      if (!lastMessage) {
        return;
      }

      await this.sendEmailToUser(ticket.user_email, {
        subject: `工单回复 - ${ticket.ticket_number}`,
        template: 'ticket_reply_user',
        data: {
          username: ticket.username || ticket.user_email,
          ticketNumber: ticket.ticket_number,
          subject: ticket.subject,
          replyMessage: lastMessage.message,
          ticketUrl: `${this.configService.get('FRONTEND_URL')}/tickets/${ticketId}`
        }
      });

      await this.logNotification({
        type: 'ticket_reply',
        recipient_id: userId,
        ticket_id: ticketId,
        status: 'sent'
      });

    } catch (error) {
      this.logger.error(`发送工单回复通知失败: ${error.message}`);
    }
  }

  async sendTicketStatusChangeNotification(ticketId: number, oldStatus: string, newStatus: string): Promise<void> {
    try {
      const knex = this.databaseService.getKnex();

      const ticket = await knex('tickets')
        .select([
          'tickets.*',
          'users.email as user_email',
          'users.username as username'
        ])
        .leftJoin('users', 'tickets.user_id', 'users.id')
        .where('tickets.id', ticketId)
        .first();

      if (!ticket) {
        return;
      }

      const statusMessages = {
        'open': '已开启',
        'in_progress': '处理中',
        'waiting_user': '等待用户回复',
        'waiting_admin': '等待客服回复',
        'resolved': '已解决',
        'closed': '已关闭'
      };

      await this.sendEmailToUser(ticket.user_email, {
        subject: `工单状态更新 - ${ticket.ticket_number}`,
        template: 'ticket_status_change',
        data: {
          username: ticket.username || ticket.user_email,
          ticketNumber: ticket.ticket_number,
          subject: ticket.subject,
          oldStatus: statusMessages[oldStatus] || oldStatus,
          newStatus: statusMessages[newStatus] || newStatus,
          ticketUrl: `${this.configService.get('FRONTEND_URL')}/tickets/${ticketId}`
        }
      });

      await this.logNotification({
        type: 'ticket_status_change',
        recipient_id: ticket.user_id,
        ticket_id: ticketId,
        status: 'sent'
      });

    } catch (error) {
      this.logger.error(`发送工单状态变更通知失败: ${error.message}`);
    }
  }

  async sendTicketEscalationNotification(ticketId: number): Promise<void> {
    try {
      const knex = this.databaseService.getKnex();

      const ticket = await knex('tickets')
        .select([
          'tickets.*',
          'users.email as user_email',
          'users.username as username'
        ])
        .leftJoin('users', 'tickets.user_id', 'users.id')
        .where('tickets.id', ticketId)
        .first();

      if (!ticket) {
        return;
      }

      // 发送给高级管理员
      const managers = await knex('users')
        .where('role', 'admin')
        .where('status', 'active')
        .whereNotNull('email');

      for (const manager of managers) {
        await this.sendEmailToAdmin(manager.email, {
          subject: `工单升级通知 - ${ticket.ticket_number}`,
          template: 'ticket_escalation',
          data: {
            managerName: manager.username || manager.email,
            ticketNumber: ticket.ticket_number,
            userEmail: ticket.user_email,
            subject: ticket.subject,
            priority: ticket.priority,
            category: ticket.category,
            createdAt: ticket.created_at,
            ticketUrl: `${this.configService.get('FRONTEND_URL')}/admin/tickets/${ticketId}`
          }
        });
      }

      await this.logNotification({
        type: 'ticket_escalation',
        ticket_id: ticketId,
        status: 'sent'
      });

    } catch (error) {
      this.logger.error(`发送工单升级通知失败: ${error.message}`);
    }
  }

  async sendSatisfactionSurvey(ticketId: number): Promise<void> {
    try {
      const knex = this.databaseService.getKnex();

      const ticket = await knex('tickets')
        .select([
          'tickets.*',
          'users.email as user_email',
          'users.username as username'
        ])
        .leftJoin('users', 'tickets.user_id', 'users.id')
        .where('tickets.id', ticketId)
        .where('tickets.status', 'resolved')
        .first();

      if (!ticket) {
        return;
      }

      await this.sendEmailToUser(ticket.user_email, {
        subject: `满意度调查 - ${ticket.ticket_number}`,
        template: 'satisfaction_survey',
        data: {
          username: ticket.username || ticket.user_email,
          ticketNumber: ticket.ticket_number,
          subject: ticket.subject,
          surveyUrl: `${this.configService.get('FRONTEND_URL')}/tickets/${ticketId}/satisfaction`
        }
      });

      await this.logNotification({
        type: 'satisfaction_survey',
        recipient_id: ticket.user_id,
        ticket_id: ticketId,
        status: 'sent'
      });

    } catch (error) {
      this.logger.error(`发送满意度调查失败: ${error.message}`);
    }
  }

  async sendBulkNotification(userIds: number[], subject: string, message: string): Promise<void> {
    try {
      const knex = this.databaseService.getKnex();

      const users = await knex('users')
        .whereIn('id', userIds)
        .where('status', 'active')
        .whereNotNull('email');

      for (const user of users) {
        await this.sendEmailToUser(user.email, {
          subject,
          template: 'bulk_notification',
          data: {
            username: user.username || user.email,
            message
          }
        });

        await this.logNotification({
          type: 'bulk_notification',
          recipient_id: user.id,
          status: 'sent'
        });
      }

    } catch (error) {
      this.logger.error(`发送批量通知失败: ${error.message}`);
    }
  }

  private async sendEmailToUser(email: string, options: any): Promise<void> {
    const template = this.getEmailTemplate(options.template, options.data);
    
    await this.transporter.sendMail({
      from: this.configService.get<string>('SMTP_FROM'),
      to: email,
      subject: options.subject,
      html: template
    });
  }

  private async sendEmailToAdmin(email: string, options: any): Promise<void> {
    const template = this.getEmailTemplate(options.template, options.data);
    
    await this.transporter.sendMail({
      from: this.configService.get<string>('SMTP_FROM'),
      to: email,
      subject: options.subject,
      html: template
    });
  }

  private getEmailTemplate(templateName: string, data: any): string {
    // 简单的模板系统，实际项目中可以使用更复杂的模板引擎
    const templates = {
      ticket_created_user: `
        <h2>工单创建确认</h2>
        <p>亲爱的 ${data.username}，</p>
        <p>您的工单已成功创建：</p>
        <ul>
          <li><strong>工单号：</strong>${data.ticketNumber}</li>
          <li><strong>主题：</strong>${data.subject}</li>
          <li><strong>优先级：</strong>${data.priority}</li>
          <li><strong>类别：</strong>${data.category}</li>
        </ul>
        <p>我们将尽快处理您的请求。</p>
        <p><a href="${data.ticketUrl}">查看工单详情</a></p>
      `,
      ticket_assigned_admin: `
        <h2>新工单分配</h2>
        <p>您好 ${data.adminName}，</p>
        <p>有新工单分配给您：</p>
        <ul>
          <li><strong>工单号：</strong>${data.ticketNumber}</li>
          <li><strong>用户：</strong>${data.userEmail}</li>
          <li><strong>主题：</strong>${data.subject}</li>
          <li><strong>优先级：</strong>${data.priority}</li>
          <li><strong>类别：</strong>${data.category}</li>
        </ul>
        <p><a href="${data.ticketUrl}">立即处理</a></p>
      `,
      ticket_reply_user: `
        <h2>工单回复</h2>
        <p>亲爱的 ${data.username}，</p>
        <p>您的工单 ${data.ticketNumber} 有新回复：</p>
        <blockquote>${data.replyMessage}</blockquote>
        <p><a href="${data.ticketUrl}">查看完整对话</a></p>
      `,
      ticket_status_change: `
        <h2>工单状态更新</h2>
        <p>亲爱的 ${data.username}，</p>
        <p>您的工单 ${data.ticketNumber} 状态已更新：</p>
        <p><strong>${data.oldStatus}</strong> → <strong>${data.newStatus}</strong></p>
        <p><a href="${data.ticketUrl}">查看工单详情</a></p>
      `,
      ticket_escalation: `
        <h2>工单升级通知</h2>
        <p>您好 ${data.managerName}，</p>
        <p>工单 ${data.ticketNumber} 已升级，需要您的关注：</p>
        <ul>
          <li><strong>用户：</strong>${data.userEmail}</li>
          <li><strong>主题：</strong>${data.subject}</li>
          <li><strong>优先级：</strong>${data.priority}</li>
          <li><strong>创建时间：</strong>${data.createdAt}</li>
        </ul>
        <p><a href="${data.ticketUrl}">立即处理</a></p>
      `,
      satisfaction_survey: `
        <h2>满意度调查</h2>
        <p>亲爱的 ${data.username}，</p>
        <p>您的工单 ${data.ticketNumber} 已解决，请为我们的服务评分：</p>
        <p><a href="${data.surveyUrl}">参与满意度调查</a></p>
      `,
      bulk_notification: `
        <h2>系统通知</h2>
        <p>亲爱的 ${data.username}，</p>
        <p>${data.message}</p>
      `
    };

    return templates[templateName] || `<p>${data.message}</p>`;
  }

  private async logNotification(logData: any): Promise<void> {
    try {
      const knex = this.databaseService.getKnex();
      await knex('notification_logs').insert({
        ...logData,
        created_at: new Date()
      });
    } catch (error) {
      this.logger.error(`记录通知日志失败: ${error.message}`);
    }
  }
}
