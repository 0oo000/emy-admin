"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CustomerServiceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerServiceService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const database_service_1 = require("../database/database.service");
const rxjs_1 = require("rxjs");
let CustomerServiceService = CustomerServiceService_1 = class CustomerServiceService {
    constructor(httpService, configService, databaseService) {
        this.httpService = httpService;
        this.configService = configService;
        this.databaseService = databaseService;
        this.logger = new common_1.Logger(CustomerServiceService_1.name);
        this.botToken = this.configService.get('TELEGRAM_BOT_TOKEN');
        this.adminChatId = this.configService.get('TELEGRAM_ADMIN_CHAT_ID');
        this.baseUrl = `https://api.telegram.org/bot${this.botToken}`;
    }
    async getActiveCustomerServices() {
        const knex = this.databaseService.getKnex();
        return knex('customer_services')
            .where({ is_enabled: true })
            .orderBy('display_order', 'asc')
            .select('*');
    }
    async sendMessageToTelegram(messageData) {
        try {
            const knex = this.databaseService.getKnex();
            const sessionId = messageData.session_id || this.generateSessionId();
            const [messageId] = await knex('customer_service_messages').insert({
                session_id: sessionId,
                name: messageData.name,
                contact: messageData.contact,
                message: messageData.message,
                status: 'pending',
                created_at: knex.fn.now(),
            });
            const telegramMessage = `
🔔 *新客服咨询*

👤 姓名: ${messageData.name}
📱 联系方式: ${messageData.contact}
🆔 会话ID: \`${sessionId}\`

💬 消息内容:
${messageData.message}

⏰ 时间: ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}
      `;
            const keyboard = {
                inline_keyboard: [
                    [
                        { text: '✅ 已处理', callback_data: `cs_done_${messageId}` },
                        { text: '📝 回复', callback_data: `cs_reply_${messageId}` }
                    ]
                ]
            };
            if (this.botToken && this.botToken !== 'your_bot_token_here' && this.adminChatId && this.adminChatId !== 'your_admin_chat_id_here') {
                try {
                    await this.sendTelegramMessage(this.adminChatId, telegramMessage, keyboard);
                    await knex('customer_service_messages')
                        .where({ id: messageId })
                        .update({
                        status: 'sent',
                        sent_at: knex.fn.now()
                    });
                    this.logger.log(`客服消息已发送到Telegram: ${messageId}`);
                }
                catch (error) {
                    this.logger.warn(`Telegram发送失败，消息已保存到数据库: ${error.message}`);
                }
            }
            else {
                this.logger.warn('Telegram配置未完成，消息已保存到数据库，等待配置后发送');
            }
            return {
                success: true,
                message_id: messageId,
                session_id: sessionId,
                message: '消息已发送，客服将尽快回复'
            };
        }
        catch (error) {
            this.logger.error(`发送客服消息失败: ${error.message}`);
            throw error;
        }
    }
    async getSessionHistory(sessionId) {
        const knex = this.databaseService.getKnex();
        return knex('customer_service_messages')
            .where({ session_id: sessionId })
            .orderBy('created_at', 'asc')
            .select('*');
    }
    async handleTelegramCallback(callbackQuery) {
        try {
            const data = callbackQuery.data;
            const chatId = callbackQuery.message.chat.id;
            if (data.startsWith('cs_done_')) {
                const messageId = parseInt(data.replace('cs_done_', ''));
                await this.markMessageAsDone(messageId);
                await this.answerCallbackQuery(callbackQuery.id, '✅ 已标记为已处理');
            }
            else if (data.startsWith('cs_reply_')) {
                const messageId = parseInt(data.replace('cs_reply_', ''));
                await this.answerCallbackQuery(callbackQuery.id, '💬 请直接回复此消息');
            }
        }
        catch (error) {
            this.logger.error(`处理Telegram回调失败: ${error.message}`);
        }
    }
    async markMessageAsDone(messageId) {
        const knex = this.databaseService.getKnex();
        await knex('customer_service_messages')
            .where({ id: messageId })
            .update({
            status: 'completed',
            completed_at: knex.fn.now()
        });
    }
    async sendTelegramMessage(chatId, text, replyMarkup) {
        try {
            const payload = {
                chat_id: chatId,
                text,
                parse_mode: 'Markdown'
            };
            if (replyMarkup) {
                payload.reply_markup = replyMarkup;
            }
            await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${this.baseUrl}/sendMessage`, payload));
        }
        catch (error) {
            this.logger.error(`发送Telegram消息失败: ${error.message}`);
            throw error;
        }
    }
    async answerCallbackQuery(callbackQueryId, text) {
        try {
            await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${this.baseUrl}/answerCallbackQuery`, {
                callback_query_id: callbackQueryId,
                text: text || '操作完成'
            }));
        }
        catch (error) {
            this.logger.error(`回答回调查询失败: ${error.message}`);
        }
    }
    generateSessionId() {
        return `CS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    async getStatistics(days = 7) {
        const knex = this.databaseService.getKnex();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const total = await knex('customer_service_messages')
            .where('created_at', '>=', startDate)
            .count('* as count')
            .first();
        const byStatus = await knex('customer_service_messages')
            .where('created_at', '>=', startDate)
            .groupBy('status')
            .select('status')
            .count('* as count');
        const avgResponseTime = await knex('customer_service_messages')
            .where('created_at', '>=', startDate)
            .whereNotNull('completed_at')
            .select(knex.raw('AVG(TIMESTAMPDIFF(MINUTE, created_at, completed_at)) as avg_minutes'))
            .first();
        return {
            total: total?.count || 0,
            by_status: byStatus,
            avg_response_time_minutes: avgResponseTime?.avg_minutes || 0,
            period_days: days
        };
    }
    async upsertCustomerServiceConfig(configData) {
        const knex = this.databaseService.getKnex();
        const existing = await knex('customer_services')
            .where({ type: configData.type })
            .first();
        if (existing) {
            await knex('customer_services')
                .where({ id: existing.id })
                .update({
                ...configData,
                updated_at: knex.fn.now()
            });
            return { ...existing, ...configData };
        }
        else {
            const [id] = await knex('customer_services').insert({
                ...configData,
                created_at: knex.fn.now(),
                updated_at: knex.fn.now()
            });
            return { id, ...configData };
        }
    }
    async getAllCustomerServices() {
        const knex = this.databaseService.getKnex();
        return knex('customer_services')
            .orderBy('display_order', 'asc')
            .select('*');
    }
    async updateCustomerService(id, updateData) {
        const knex = this.databaseService.getKnex();
        await knex('customer_services')
            .where({ id })
            .update({
            ...updateData,
            updated_at: knex.fn.now()
        });
        return knex('customer_services').where({ id }).first();
    }
    async deleteCustomerService(id) {
        const knex = this.databaseService.getKnex();
        await knex('customer_services')
            .where({ id })
            .delete();
    }
};
exports.CustomerServiceService = CustomerServiceService;
exports.CustomerServiceService = CustomerServiceService = CustomerServiceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        config_1.ConfigService,
        database_service_1.DatabaseService])
], CustomerServiceService);
//# sourceMappingURL=customer-service.service.js.map