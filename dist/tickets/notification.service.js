"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var NotificationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let NotificationService = NotificationService_1 = class NotificationService {
    constructor(databaseService, configService) {
        this.databaseService = databaseService;
        this.configService = configService;
        this.logger = new common_1.Logger(NotificationService_1.name);
        this.initializeEmailTransporter();
    }
    initializeEmailTransporter() {
        this.transporter = nodemailer.createTransport({
            host: this.configService.get('SMTP_HOST'),
            port: this.configService.get('SMTP_PORT'),
            secure: this.configService.get('SMTP_SECURE'),
            auth: {
                user: this.configService.get('SMTP_USER'),
                pass: this.configService.get('SMTP_PASS'),
            },
        });
    }
    async sendTicketCreatedNotification(ticketId, userId, assignedTo) {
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
                this.logger.error(`工单 ${ticketId} 不存在`);
                return;
            }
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
            await this.logNotification({
                type: 'ticket_created',
                recipient_id: userId,
                ticket_id: ticketId,
                status: 'sent'
            });
        }
        catch (error) {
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
    async sendTicketReplyNotification(ticketId, userId) {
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
        }
        catch (error) {
            this.logger.error(`发送工单回复通知失败: ${error.message}`);
        }
    }
    async sendTicketStatusChangeNotification(ticketId, oldStatus, newStatus) {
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
        }
        catch (error) {
            this.logger.error(`发送工单状态变更通知失败: ${error.message}`);
        }
    }
    async sendTicketEscalationNotification(ticketId) {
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
        }
        catch (error) {
            this.logger.error(`发送工单升级通知失败: ${error.message}`);
        }
    }
    async sendSatisfactionSurvey(ticketId) {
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
        }
        catch (error) {
            this.logger.error(`发送满意度调查失败: ${error.message}`);
        }
    }
    async sendBulkNotification(userIds, subject, message) {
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
        }
        catch (error) {
            this.logger.error(`发送批量通知失败: ${error.message}`);
        }
    }
    async sendEmailToUser(email, options) {
        const template = this.getEmailTemplate(options.template, options.data);
        await this.transporter.sendMail({
            from: this.configService.get('SMTP_FROM'),
            to: email,
            subject: options.subject,
            html: template
        });
    }
    async sendEmailToAdmin(email, options) {
        const template = this.getEmailTemplate(options.template, options.data);
        await this.transporter.sendMail({
            from: this.configService.get('SMTP_FROM'),
            to: email,
            subject: options.subject,
            html: template
        });
    }
    getEmailTemplate(templateName, data) {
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
    async logNotification(logData) {
        try {
            const knex = this.databaseService.getKnex();
            await knex('notification_logs').insert({
                ...logData,
                created_at: new Date()
            });
        }
        catch (error) {
            this.logger.error(`记录通知日志失败: ${error.message}`);
        }
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = NotificationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        config_1.ConfigService])
], NotificationService);
//# sourceMappingURL=notification.service.js.map