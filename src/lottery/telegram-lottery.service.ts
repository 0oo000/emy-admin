import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service';
import { firstValueFrom } from 'rxjs';
import { toNumber } from '../utils/type-helpers';

@Injectable()
export class TelegramLotteryService {
  private readonly logger = new Logger(TelegramLotteryService.name);
  private readonly botToken: string;
  private readonly baseUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly databaseService: DatabaseService,
  ) {
    this.botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    this.baseUrl = `https://api.telegram.org/bot${this.botToken}`;
  }

  async notifyLotteryStart(lotteryId: number): Promise<void> {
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

    } catch (error) {
      this.logger.error(`发送抽奖开始通知失败: ${error.message}`);
    }
  }

  async notifyLotteryResults(lotteryId: number, winners: any[]): Promise<void> {
    try {
      const knex = this.databaseService.getKnex();
      
      const lottery = await knex('lotteries')
        .where('id', lotteryId)
        .first();

      if (!lottery || !lottery.telegram_channel) {
        return;
      }

      // 获取中奖者详细信息
      const winnerDetails = await this.getWinnerDetails(winners);
      
      const message = this.formatLotteryResultsMessage(lottery, winnerDetails);
      
      await this.sendMessage(lottery.telegram_channel, message);

      // 私聊通知中奖者
      for (const winner of winnerDetails) {
        if (winner.telegram_id) {
          await this.notifyWinner(winner, lottery);
        }
      }

    } catch (error) {
      this.logger.error(`发送抽奖结果通知失败: ${error.message}`);
    }
  }

  async handleLotteryParticipation(callbackQuery: any): Promise<void> {
    try {
      const data = callbackQuery.data;
      const chatId = callbackQuery.message.chat.id;
      const userId = callbackQuery.from.id;
      const username = callbackQuery.from.username;

      if (data.startsWith('lottery_join_')) {
        const lotteryId = parseInt(data.replace('lottery_join_', ''));
        await this.processLotteryJoin(lotteryId, userId, username, chatId);
      } else if (data.startsWith('lottery_info_')) {
        const lotteryId = parseInt(data.replace('lottery_info_', ''));
        await this.sendLotteryInfo(lotteryId, chatId);
      } else if (data.startsWith('lottery_rules_')) {
        const lotteryId = parseInt(data.replace('lottery_rules_', ''));
        await this.sendLotteryRules(lotteryId, chatId);
      }

      await this.answerCallbackQuery(callbackQuery.id);

    } catch (error) {
      this.logger.error(`处理抽奖参与失败: ${error.message}`);
      await this.answerCallbackQuery(callbackQuery.id, '操作失败，请稍后重试');
    }
  }

  private async processLotteryJoin(lotteryId: number, telegramUserId: string, username: string, chatId: string): Promise<void> {
    const knex = this.databaseService.getKnex();

    try {
      // 查找用户
      const user = await knex('users')
        .where('telegram_id', telegramUserId)
        .first();

      if (!user) {
        await this.sendMessage(chatId, '❌ 您还没有绑定账户，请先在网站注册并绑定Telegram账户');
        return;
      }

      // 检查抽奖状态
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

      // 检查是否已参与
      const existingParticipation = await knex('lottery_participants')
        .where('lottery_id', lotteryId)
        .where('user_id', user.id)
        .first();

      if (existingParticipation && !lottery.allow_multiple_entries) {
        await this.sendMessage(chatId, '✅ 您已经参与过此抽奖活动了');
        return;
      }

      // 检查参与条件
      if (lottery.participation_method === 'paid' && lottery.participation_cost > 0) {
        const wallet = await knex('wallets').where('user_id', user.id).first();
        if (!wallet || wallet.balance < lottery.participation_cost) {
          await this.sendMessage(chatId, `❌ 余额不足，需要 ${lottery.participation_cost} 元参与费用`);
          return;
        }
      }

      // 参与抽奖
      const trx = await knex.transaction();
      
      try {
        // 扣除费用（如果需要）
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

        // 记录参与
        if (existingParticipation) {
          await trx('lottery_participants')
            .where('id', existingParticipation.id)
            .increment('entries', 1);
        } else {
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

      } catch (error) {
        await trx.rollback();
        throw error;
      }

    } catch (error) {
      this.logger.error(`处理Telegram抽奖参与失败: ${error.message}`);
      await this.sendMessage(chatId, '❌ 参与失败，请稍后重试');
    }
  }

  private async sendLotteryInfo(lotteryId: number, chatId: string): Promise<void> {
    const knex = this.databaseService.getKnex();

    const lottery = await knex('lotteries')
      .where('id', lotteryId)
      .first();

    if (!lottery) {
      await this.sendMessage(chatId, '❌ 抽奖活动不存在');
      return;
    }

    // 获取奖品信息
    const prizes = await knex('lottery_prizes')
      .where('lottery_id', lotteryId)
      .orderBy('display_order', 'asc');

    // 获取参与统计
    const participantCount = await knex('lottery_participants')
      .where('lottery_id', lotteryId)
      .countDistinct('user_id as count')
      .first();

    const message = this.formatLotteryInfoMessage(lottery, prizes, toNumber((participantCount as any).count));
    
    await this.sendMessage(chatId, message);
  }

  private async sendLotteryRules(lotteryId: number, chatId: string): Promise<void> {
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

  private async notifyWinner(winner: any, lottery: any): Promise<void> {
    const message = `🎉 *恭喜中奖！*

您在抽奖活动 "${lottery.title}" 中获得了：
🏆 ${winner.prize_name}

请登录网站查看详情并领取奖品。

🔗 [立即查看](${this.configService.get('FRONTEND_URL')}/lottery/winners)`;

    await this.sendMessage(winner.telegram_id, message);
  }

  private formatLotteryStartMessage(lottery: any): string {
    return `🎊 *新抽奖活动开始！*

📋 ${lottery.title}

📝 ${lottery.description}

💰 参与费用: ${lottery.participation_cost} 元
👥 最大参与人数: ${lottery.max_participants}
⏰ 结束时间: ${lottery.end_time ? new Date(lottery.end_time).toLocaleString('zh-CN') : '人满即开'}

点击下方按钮参与抽奖！🍀`;
  }

  private formatLotteryResultsMessage(lottery: any, winners: any[]): string {
    let message = `🎉 *抽奖结果公布*

📋 ${lottery.title}

🏆 *中奖名单*:
`;

    if (winners.length === 0) {
      message += '本次抽奖无人中奖 😢';
    } else {
      winners.forEach((winner, index) => {
        const displayName = winner.username || winner.email.substring(0, 3) + '***';
        message += `${index + 1}. ${displayName} - ${winner.prize_name}\n`;
      });
    }

    message += `\n🎫 总参与人数: ${lottery.participant_count || 0}`;
    message += `\n⏰ 开奖时间: ${new Date().toLocaleString('zh-CN')}`;

    return message;
  }

  private formatLotteryInfoMessage(lottery: any, prizes: any[], participantCount: number): string {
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

  private createLotteryKeyboard(lotteryId: number): any {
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

  private async getWinnerDetails(winners: any[]): Promise<any[]> {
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

  private async sendMessage(chatId: string, text: string, replyMarkup?: any): Promise<void> {
    try {
      const payload: any = {
        chat_id: chatId,
        text,
        parse_mode: 'Markdown'
      };

      if (replyMarkup) {
        payload.reply_markup = replyMarkup;
      }

      await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/sendMessage`, payload)
      );

    } catch (error) {
      this.logger.error(`发送Telegram消息失败: ${error.message}`);
    }
  }

  private async answerCallbackQuery(callbackQueryId: string, text?: string): Promise<void> {
    try {
      await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/answerCallbackQuery`, {
          callback_query_id: callbackQueryId,
          text: text || '操作完成'
        })
      );
    } catch (error) {
      this.logger.error(`回答回调查询失败: ${error.message}`);
    }
  }

  private getParticipationMethodText(method: string): string {
    const texts = {
      'free': '免费参与',
      'paid': '付费参与',
      'points': '积分参与',
      'invitation': '邀请参与'
    };
    return texts[method] || method;
  }

  private getStatusText(status: string): string {
    const texts = {
      'draft': '草稿',
      'active': '进行中',
      'paused': '暂停',
      'completed': '已完成',
      'cancelled': '已取消'
    };
    return texts[status] || status;
  }
}
