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
var TelegramService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const database_service_1 = require("../database/database.service");
const rxjs_1 = require("rxjs");
let TelegramService = TelegramService_1 = class TelegramService {
    constructor(httpService, configService, databaseService) {
        this.httpService = httpService;
        this.configService = configService;
        this.databaseService = databaseService;
        this.logger = new common_1.Logger(TelegramService_1.name);
        this.botToken = this.configService.get('TELEGRAM_BOT_TOKEN');
        this.baseUrl = `https://api.telegram.org/bot${this.botToken}`;
    }
    async notifyNewTicket(ticketId, adminId) {
        try {
            const knex = this.databaseService.getKnex();
            const admin = await knex('users')
                .where('id', adminId)
                .first();
            if (!admin || !admin.telegram_id) {
                this.logger.warn(`管理员 ${adminId} 没有配置Telegram ID`);
                return;
            }
            const ticket = await knex('tickets')
                .select([
                'tickets.*',
                'users.email as user_email'
            ])
                .leftJoin('users', 'tickets.user_id', 'users.id')
                .where('tickets.id', ticketId)
                .first();
            if (!ticket) {
                this.logger.error(`工单 ${ticketId} 不存在`);
                return;
            }
            const message = `
🎫 *新工单分配*

📋 工单号: \`${ticket.ticket_number}\`
👤 用户: ${ticket.user_email}
📝 主题: ${ticket.subject}
⚡ 优先级: ${this.getPriorityEmoji(ticket.priority)} ${ticket.priority}
📂 类别: ${ticket.category}

💬 描述:
${ticket.description.substring(0, 200)}${ticket.description.length > 200 ? '...' : ''}

🔗 [查看工单详情](${this.configService.get('FRONTEND_URL')}/admin/tickets/${ticketId})
      `;
            const keyboard = {
                inline_keyboard: [
                    [
                        { text: '📝 回复', callback_data: `reply_${ticketId}` },
                        { text: '✅ 接受', callback_data: `accept_${ticketId}` }
                    ],
                    [
                        { text: '🔄 转移', callback_data: `transfer_${ticketId}` },
                        { text: '🔧 处理中', callback_data: `progress_${ticketId}` }
                    ]
                ]
            };
            await this.sendMessage(admin.telegram_id, message, keyboard);
        }
        catch (error) {
            this.logger.error(`发送新工单通知失败: ${error.message}`);
        }
    }
    async notifyTicketReply(ticketId, adminId) {
        try {
            const knex = this.databaseService.getKnex();
            const admin = await knex('users')
                .where('id', adminId)
                .first();
            if (!admin || !admin.telegram_id) {
                return;
            }
            const ticket = await knex('tickets')
                .select([
                'tickets.*',
                'users.email as user_email'
            ])
                .leftJoin('users', 'tickets.user_id', 'users.id')
                .where('tickets.id', ticketId)
                .first();
            const lastMessage = await knex('ticket_messages')
                .where('ticket_id', ticketId)
                .orderBy('created_at', 'desc')
                .first();
            const message = `
💬 *工单有新回复*

📋 工单号: \`${ticket.ticket_number}\`
👤 用户: ${ticket.user_email}
📝 主题: ${ticket.subject}

💭 最新回复:
${lastMessage.message.substring(0, 300)}${lastMessage.message.length > 300 ? '...' : ''}

🔗 [查看完整对话](${this.configService.get('FRONTEND_URL')}/admin/tickets/${ticketId})
      `;
            const keyboard = {
                inline_keyboard: [
                    [
                        { text: '💬 快速回复', callback_data: `quick_reply_${ticketId}` },
                        { text: '📱 查看详情', callback_data: `view_${ticketId}` }
                    ]
                ]
            };
            await this.sendMessage(admin.telegram_id, message, keyboard);
        }
        catch (error) {
            this.logger.error(`发送工单回复通知失败: ${error.message}`);
        }
    }
    async notifyTicketAssigned(ticketId, adminId) {
        try {
            const knex = this.databaseService.getKnex();
            const admin = await knex('users')
                .where('id', adminId)
                .first();
            if (!admin || !admin.telegram_id) {
                return;
            }
            const ticket = await knex('tickets')
                .select([
                'tickets.*',
                'users.email as user_email'
            ])
                .leftJoin('users', 'tickets.user_id', 'users.id')
                .where('tickets.id', ticketId)
                .first();
            const message = `
🔄 *工单已分配给您*

📋 工单号: \`${ticket.ticket_number}\`
👤 用户: ${ticket.user_email}
📝 主题: ${ticket.subject}
⚡ 优先级: ${this.getPriorityEmoji(ticket.priority)} ${ticket.priority}

🔗 [立即处理](${this.configService.get('FRONTEND_URL')}/admin/tickets/${ticketId})
      `;
            const keyboard = {
                inline_keyboard: [
                    [
                        { text: '✅ 接受处理', callback_data: `accept_${ticketId}` },
                        { text: '❌ 拒绝处理', callback_data: `reject_${ticketId}` }
                    ]
                ]
            };
            await this.sendMessage(admin.telegram_id, message, keyboard);
        }
        catch (error) {
            this.logger.error(`发送工单分配通知失败: ${error.message}`);
        }
    }
    async handleCallback(callbackQuery) {
        try {
            const data = callbackQuery.data;
            const chatId = callbackQuery.message.chat.id;
            const messageId = callbackQuery.message.message_id;
            const [action, ticketId] = data.split('_');
            switch (action) {
                case 'reply':
                    await this.handleReplyAction(chatId, ticketId);
                    break;
                case 'accept':
                    await this.handleAcceptAction(chatId, ticketId);
                    break;
                case 'transfer':
                    await this.handleTransferAction(chatId, ticketId);
                    break;
                case 'progress':
                    await this.handleProgressAction(chatId, ticketId);
                    break;
                case 'quick':
                    if (data.startsWith('quick_reply_')) {
                        await this.handleQuickReplyAction(chatId, ticketId);
                    }
                    break;
                case 'view':
                    await this.handleViewAction(chatId, ticketId);
                    break;
                case 'reject':
                    await this.handleRejectAction(chatId, ticketId);
                    break;
            }
            await this.answerCallbackQuery(callbackQuery.id);
        }
        catch (error) {
            this.logger.error(`处理Telegram回调失败: ${error.message}`);
        }
    }
    async handleTextMessage(message) {
        try {
            const chatId = message.chat.id;
            const text = message.text;
            if (message.reply_to_message && message.reply_to_message.text.includes('工单号:')) {
                await this.handleTicketReply(chatId, text, message.reply_to_message);
                return;
            }
            if (text.startsWith('/')) {
                await this.handleCommand(chatId, text);
                return;
            }
            await this.sendHelpMessage(chatId);
        }
        catch (error) {
            this.logger.error(`处理Telegram消息失败: ${error.message}`);
        }
    }
    async handleReplyAction(chatId, ticketId) {
        const message = `请回复此消息来回复工单 #${ticketId}:`;
        await this.sendMessage(chatId, message);
    }
    async handleAcceptAction(chatId, ticketId) {
        const knex = this.databaseService.getKnex();
        await knex('tickets')
            .where('id', parseInt(ticketId))
            .update({ status: 'in_progress' });
        await this.sendMessage(chatId, `✅ 已接受处理工单 #${ticketId}`);
    }
    async handleProgressAction(chatId, ticketId) {
        const knex = this.databaseService.getKnex();
        await knex('tickets')
            .where('id', parseInt(ticketId))
            .update({ status: 'in_progress' });
        await this.sendMessage(chatId, `🔧 工单 #${ticketId} 已标记为处理中`);
    }
    async handleTransferAction(chatId, ticketId) {
        const knex = this.databaseService.getKnex();
        const admins = await knex('users')
            .where('role', 'admin')
            .where('status', 'active')
            .whereNotNull('telegram_id')
            .select('id', 'email', 'username');
        const keyboard = {
            inline_keyboard: admins.map(admin => [
                { text: admin.email, callback_data: `transfer_to_${admin.id}_${ticketId}` }
            ])
        };
        await this.sendMessage(chatId, `选择要转移工单 #${ticketId} 的管理员:`, keyboard);
    }
    async handleQuickReplyAction(chatId, ticketId) {
        const quickReplies = [
            '感谢您的反馈，我们正在处理中...',
            '请提供更多详细信息以便我们更好地帮助您',
            '问题已解决，请确认是否还有其他需要帮助的地方',
            '我们已收到您的请求，将在24小时内回复'
        ];
        const keyboard = {
            inline_keyboard: quickReplies.map((reply, index) => [
                { text: reply.substring(0, 30) + '...', callback_data: `send_reply_${index}_${ticketId}` }
            ])
        };
        await this.sendMessage(chatId, `选择快速回复模板 (工单 #${ticketId}):`, keyboard);
    }
    async handleViewAction(chatId, ticketId) {
        const knex = this.databaseService.getKnex();
        const ticket = await knex('tickets')
            .select([
            'tickets.*',
            'users.email as user_email'
        ])
            .leftJoin('users', 'tickets.user_id', 'users.id')
            .where('tickets.id', parseInt(ticketId))
            .first();
        if (!ticket) {
            await this.sendMessage(chatId, '❌ 工单不存在');
            return;
        }
        const message = `
📋 *工单详情*

🆔 工单号: \`${ticket.ticket_number}\`
👤 用户: ${ticket.user_email}
📝 主题: ${ticket.subject}
📊 状态: ${ticket.status}
⚡ 优先级: ${this.getPriorityEmoji(ticket.priority)} ${ticket.priority}
📂 类别: ${ticket.category}
📅 创建时间: ${new Date(ticket.created_at).toLocaleString('zh-CN')}

💬 描述:
${ticket.description}
    `;
        await this.sendMessage(chatId, message);
    }
    async handleRejectAction(chatId, ticketId) {
        await this.sendMessage(chatId, `❌ 已拒绝处理工单 #${ticketId}，工单将重新分配`);
    }
    async handleCommand(chatId, command) {
        switch (command) {
            case '/start':
                await this.sendWelcomeMessage(chatId);
                break;
            case '/help':
                await this.sendHelpMessage(chatId);
                break;
            case '/tickets':
                await this.sendMyTickets(chatId);
                break;
            case '/stats':
                await this.sendTicketStats(chatId);
                break;
            default:
                await this.sendMessage(chatId, '❓ 未知命令，输入 /help 查看可用命令');
        }
    }
    async sendWelcomeMessage(chatId) {
        const message = `
🤖 *欢迎使用Emby工单系统*

我是您的工单助手，可以帮助您：
• 📨 接收新工单通知
• 💬 快速回复工单
• 📊 查看工单统计
• 🔄 管理工单状态

输入 /help 查看所有可用命令
    `;
        await this.sendMessage(chatId, message);
    }
    async sendHelpMessage(chatId) {
        const message = `
📚 *可用命令*

/start - 开始使用
/help - 显示帮助信息
/tickets - 查看我的工单
/stats - 查看工单统计

💡 *使用技巧*
• 回复包含工单号的消息可直接回复工单
• 点击通知消息中的按钮快速操作
• 使用快速回复模板提高效率
    `;
        await this.sendMessage(chatId, message);
    }
    async sendMyTickets(chatId) {
        const message = '📋 正在获取您的工单列表...';
        await this.sendMessage(chatId, message);
    }
    async sendTicketStats(chatId) {
        const message = '📊 正在获取工单统计信息...';
        await this.sendMessage(chatId, message);
    }
    async sendMessage(chatId, text, replyMarkup) {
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
    getPriorityEmoji(priority) {
        const emojis = {
            'low': '🟢',
            'normal': '🟡',
            'high': '🟠',
            'urgent': '🔴'
        };
        return emojis[priority] || '⚪';
    }
    async handleTicketReply(chatId, text, replyMessage) {
        const ticketMatch = replyMessage.text.match(/工单号:\s*`?(\w+)`?/);
        if (!ticketMatch) {
            await this.sendMessage(chatId, '❌ 无法识别工单号');
            return;
        }
        const ticketNumber = ticketMatch[1];
        const knex = this.databaseService.getKnex();
        const ticket = await knex('tickets')
            .where('ticket_number', ticketNumber)
            .first();
        if (!ticket) {
            await this.sendMessage(chatId, '❌ 工单不存在');
            return;
        }
        await knex('ticket_messages').insert({
            ticket_id: ticket.id,
            message: text,
            sender_type: 'telegram',
            metadata: JSON.stringify({ telegram_chat_id: chatId })
        });
        await knex('tickets')
            .where('id', ticket.id)
            .update({ status: 'waiting_user' });
        await this.sendMessage(chatId, `✅ 已回复工单 ${ticketNumber}`);
    }
};
exports.TelegramService = TelegramService;
exports.TelegramService = TelegramService = TelegramService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        config_1.ConfigService,
        database_service_1.DatabaseService])
], TelegramService);
//# sourceMappingURL=telegram.service.js.map