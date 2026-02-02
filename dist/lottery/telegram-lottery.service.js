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
var TelegramLotteryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramLotteryService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const database_service_1 = require("../database/database.service");
const rxjs_1 = require("rxjs");
const type_helpers_1 = require("../utils/type-helpers");
let TelegramLotteryService = TelegramLotteryService_1 = class TelegramLotteryService {
    constructor(httpService, configService, databaseService) {
        this.httpService = httpService;
        this.configService = configService;
        this.databaseService = databaseService;
        this.logger = new common_1.Logger(TelegramLotteryService_1.name);
        this.botToken = this.configService.get('TELEGRAM_BOT_TOKEN');
        this.baseUrl = `https://api.telegram.org/bot${this.botToken}`;
    }
    async notifyLotteryStart(lotteryId) {
        try {
            const knex = this.databaseService.getKnex();
            const lottery = await knex('lotteries')
                .where('id', lotteryId)
                .first();
            if (!lottery || !lottery.telegram_channel) {
                return;
            }
            const message = this.formatLotteryStartMessage(lottery);
            const keyboard = this.createLotteryKeyboard(lotteryId);
            await this.sendMessage(lottery.telegram_channel, message, keyboard);
        }
        catch (error) {
            this.logger.error(`发送抽奖开始通知失败: ${error.message}`);
        }
    }
    async notifyLotteryResults(lotteryId, winners) {
        try {
            const knex = this.databaseService.getKnex();
            const lottery = await knex('lotteries')
                .where('id', lotteryId)
                .first();
            if (!lottery || !lottery.telegram_channel) {
                return;
            }
            const winnerDetails = await this.getWinnerDetails(winners);
            const message = this.formatLotteryResultsMessage(lottery, winnerDetails);
            await this.sendMessage(lottery.telegram_channel, message);
            for (const winner of winnerDetails) {
                if (winner.telegram_id) {
                    await this.notifyWinner(winner, lottery);
                }
            }
        }
        catch (error) {
            this.logger.error(`发送抽奖结果通知失败: ${error.message}`);
        }
    }
    async handleLotteryParticipation(callbackQuery) {
        try {
            const data = callbackQuery.data;
            const chatId = callbackQuery.message.chat.id;
            const userId = callbackQuery.from.id;
            const username = callbackQuery.from.username;
            if (data.startsWith('lottery_join_')) {
                const lotteryId = parseInt(data.replace('lottery_join_', ''));
                await this.processLotteryJoin(lotteryId, userId, username, chatId);
            }
            else if (data.startsWith('lottery_info_')) {
                const lotteryId = parseInt(data.replace('lottery_info_', ''));
                await this.sendLotteryInfo(lotteryId, chatId);
            }
            else if (data.startsWith('lottery_rules_')) {
                const lotteryId = parseInt(data.replace('lottery_rules_', ''));
                await this.sendLotteryRules(lotteryId, chatId);
            }
            await this.answerCallbackQuery(callbackQuery.id);
        }
        catch (error) {
            this.logger.error(`处理抽奖参与失败: ${error.message}`);
            await this.answerCallbackQuery(callbackQuery.id, '操作失败，请稍后重试');
        }
    }
    async processLotteryJoin(lotteryId, telegramUserId, username, chatId) {
        const knex = this.databaseService.getKnex();
        try {
            const user = await knex('users')
                .where('telegram_id', telegramUserId)
                .first();
            if (!user) {
                await this.sendMessage(chatId, '❌ 您还没有绑定账户，请先在网站注册并绑定Telegram账户');
                return;
            }
            const lottery = await knex('lotteries')
                .where('id', lotteryId)
                .first();
            if (!lottery) {
                await this.sendMessage(chatId, '❌ 抽奖活动不存在');
                return;
            }
            if (lottery.status !== 'active') {
                await this.sendMessage(chatId, '❌ 抽奖活动未开始或已结束');
                return;
            }
            const existingParticipation = await knex('lottery_participants')
                .where('lottery_id', lotteryId)
                .where('user_id', user.id)
                .first();
            if (existingParticipation && !lottery.allow_multiple_entries) {
                await this.sendMessage(chatId, '✅ 您已经参与过此抽奖活动了');
                return;
            }
            if (lottery.participation_method === 'paid' && lottery.participation_cost > 0) {
                const wallet = await knex('wallets').where('user_id', user.id).first();
                if (!wallet || wallet.balance < lottery.participation_cost) {
                    await this.sendMessage(chatId, `❌ 余额不足，需要 ${lottery.participation_cost} 元参与费用`);
                    return;
                }
            }
            const trx = await knex.transaction();
            try {
                if (lottery.participation_method === 'paid' && lottery.participation_cost > 0) {
                    const wallet = await trx('wallets').where('user_id', user.id).first();
                    await trx('wallets').where('id', wallet.id).decrement('balance', lottery.participation_cost);
                    await trx('wallet_transactions').insert({
                        wallet_id: wallet.id,
                        type: 'expense',
                        amount: lottery.participation_cost,
                        description: `参与抽奖: ${lottery.title}`,
                        reference_type: 'lottery_participation',
                        reference_id: lotteryId
                    });
                }
                if (existingParticipation) {
                    await trx('lottery_participants')
                        .where('id', existingParticipation.id)
                        .increment('entries', 1);
                }
                else {
                    await trx('lottery_participants').insert({
                        lottery_id: lotteryId,
                        user_id: user.id,
                        entries: 1,
                        telegram_username: username,
                        participated_at: new Date()
                    });
                }
                await trx.commit();
                const successMessage = `🎉 参与成功！

📋 抽奖活动: ${lottery.title}
🎫 您的参与次数: ${(existingParticipation?.entries || 0) + 1}
💰 参与费用: ${lottery.participation_cost} 元

祝您好运！🍀`;
                await this.sendMessage(chatId, successMessage);
            }
            catch (error) {
                await trx.rollback();
                throw error;
            }
        }
        catch (error) {
            this.logger.error(`处理Telegram抽奖参与失败: ${error.message}`);
            await this.sendMessage(chatId, '❌ 参与失败，请稍后重试');
        }
    }
    async sendLotteryInfo(lotteryId, chatId) {
        const knex = this.databaseService.getKnex();
        const lottery = await knex('lotteries')
            .where('id', lotteryId)
            .first();
        if (!lottery) {
            await this.sendMessage(chatId, '❌ 抽奖活动不存在');
            return;
        }
        const prizes = await knex('lottery_prizes')
            .where('lottery_id', lotteryId)
            .orderBy('display_order', 'asc');
        const participantCount = await knex('lottery_participants')
            .where('lottery_id', lotteryId)
            .countDistinct('user_id as count')
            .first();
        const message = this.formatLotteryInfoMessage(lottery, prizes, (0, type_helpers_1.toNumber)(participantCount.count));
        await this.sendMessage(chatId, message);
    }
    async sendLotteryRules(lotteryId, chatId) {
        const knex = this.databaseService.getKnex();
        const lottery = await knex('lotteries')
            .where('id', lotteryId)
            .first();
        if (!lottery) {
            await this.sendMessage(chatId, '❌ 抽奖活动不存在');
            return;
        }
        const message = `📜 *抽奖规则*

${lottery.rules || '暂无特殊规则'}

📋 *基本信息*
• 参与方式: ${this.getParticipationMethodText(lottery.participation_method)}
• 参与费用: ${lottery.participation_cost} 元
• 最大参与人数: ${lottery.max_participants}
• 允许多次参与: ${lottery.allow_multiple_entries ? '是' : '否'}
• 每人最多参与: ${lottery.max_entries_per_user} 次

⏰ *时间安排*
• 开始时间: ${lottery.start_time ? new Date(lottery.start_time).toLocaleString('zh-CN') : '立即开始'}
• 结束时间: ${lottery.end_time ? new Date(lottery.end_time).toLocaleString('zh-CN') : '人满即开'}
• 自动开奖: ${lottery.auto_draw ? '是' : '否'}`;
        await this.sendMessage(chatId, message);
    }
    async notifyWinner(winner, lottery) {
        const message = `🎉 *恭喜中奖！*

您在抽奖活动 "${lottery.title}" 中获得了：
🏆 ${winner.prize_name}

请登录网站查看详情并领取奖品。

🔗 [立即查看](${this.configService.get('FRONTEND_URL')}/lottery/winners)`;
        await this.sendMessage(winner.telegram_id, message);
    }
    formatLotteryStartMessage(lottery) {
        return `🎊 *新抽奖活动开始！*

📋 ${lottery.title}

📝 ${lottery.description}

💰 参与费用: ${lottery.participation_cost} 元
👥 最大参与人数: ${lottery.max_participants}
⏰ 结束时间: ${lottery.end_time ? new Date(lottery.end_time).toLocaleString('zh-CN') : '人满即开'}

点击下方按钮参与抽奖！🍀`;
    }
    formatLotteryResultsMessage(lottery, winners) {
        let message = `🎉 *抽奖结果公布*

📋 ${lottery.title}

🏆 *中奖名单*:
`;
        if (winners.length === 0) {
            message += '本次抽奖无人中奖 😢';
        }
        else {
            winners.forEach((winner, index) => {
                const displayName = winner.username || winner.email.substring(0, 3) + '***';
                message += `${index + 1}. ${displayName} - ${winner.prize_name}\n`;
            });
        }
        message += `\n🎫 总参与人数: ${lottery.participant_count || 0}`;
        message += `\n⏰ 开奖时间: ${new Date().toLocaleString('zh-CN')}`;
        return message;
    }
    formatLotteryInfoMessage(lottery, prizes, participantCount) {
        let message = `📋 *抽奖详情*

🎊 ${lottery.title}

📝 ${lottery.description}

🏆 *奖品列表*:
`;
        prizes.forEach((prize, index) => {
            message += `${index + 1}. ${prize.name} (${prize.probability}% 概率, ${prize.remaining_quantity}/${prize.quantity} 剩余)\n`;
        });
        message += `\n👥 当前参与人数: ${participantCount}/${lottery.max_participants}`;
        message += `\n💰 参与费用: ${lottery.participation_cost} 元`;
        message += `\n⏰ 状态: ${this.getStatusText(lottery.status)}`;
        return message;
    }
    createLotteryKeyboard(lotteryId) {
        return {
            inline_keyboard: [
                [
                    { text: '🎫 立即参与', callback_data: `lottery_join_${lotteryId}` },
                    { text: '📋 查看详情', callback_data: `lottery_info_${lotteryId}` }
                ],
                [
                    { text: '📜 抽奖规则', callback_data: `lottery_rules_${lotteryId}` }
                ]
            ]
        };
    }
    async getWinnerDetails(winners) {
        const knex = this.databaseService.getKnex();
        const winnerDetails = [];
        for (const winner of winners) {
            const user = await knex('users')
                .where('id', winner.user_id)
                .first();
            const prize = await knex('lottery_prizes')
                .where('id', winner.prize_id)
                .first();
            winnerDetails.push({
                ...winner,
                email: user.email,
                username: user.username,
                telegram_id: user.telegram_id,
                prize_name: prize.name
            });
        }
        return winnerDetails;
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
    getParticipationMethodText(method) {
        const texts = {
            'free': '免费参与',
            'paid': '付费参与',
            'points': '积分参与',
            'invitation': '邀请参与'
        };
        return texts[method] || method;
    }
    getStatusText(status) {
        const texts = {
            'draft': '草稿',
            'active': '进行中',
            'paused': '暂停',
            'completed': '已完成',
            'cancelled': '已取消'
        };
        return texts[status] || status;
    }
};
exports.TelegramLotteryService = TelegramLotteryService;
exports.TelegramLotteryService = TelegramLotteryService = TelegramLotteryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        config_1.ConfigService,
        database_service_1.DatabaseService])
], TelegramLotteryService);
//# sourceMappingURL=telegram-lottery.service.js.map