import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../database/database.service';
import { firstValueFrom } from 'rxjs';

export interface CustomerServiceMessage {
  name: string;
  contact: string;
  message: string;
  session_id?: string;
}

@Injectable()
export class CustomerServiceService {
  private readonly logger = new Logger(CustomerServiceService.name);
  private readonly botToken: string;
  private readonly baseUrl: string;
  private readonly adminChatId: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly databaseService: DatabaseService,
  ) {
    this.botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    this.adminChatId = this.configService.get<string>('TELEGRAM_ADMIN_CHAT_ID');
    this.baseUrl = `https://api.telegram.org/bot${this.botToken}`;
  }

  /**
   * 获取所有启用的客服配置
   */
  async getActiveCustomerServices(): Promise<any[]> {
    const knex = this.databaseService.getKnex();
    
    return knex('customer_services')
      .where({ is_enabled: true })
      .orderBy('display_order', 'asc')
      .select('*');
  }

  /**
   * 发送客服消息到Telegram
   */
  async sendMessageToTelegram(messageData: CustomerServiceMessage): Promise<any> {
    try {
      const knex = this.databaseService.getKnex();

      // 生成会话ID
      const sessionId = messageData.session_id || this.generateSessionId();

      // 保存消息到数据库
      const [messageId] = await knex('customer_service_messages').insert({
        session_id: sessionId,
        name: messageData.name,
        contact: messageData.contact,
        message: messageData.message,
        status: 'pending',
        created_at: knex.fn.now(),
      });

      // 格式化Telegram消息
      const telegramMessage = `
🔔 *新客服咨询*

👤 姓名: ${messageData.name}
📱 联系方式: ${messageData.contact}
🆔 会话ID: \`${sessionId}\`

💬 消息内容:
${messageData.message}

⏰ 时间: ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}
      `;

      // 创建回复按钮
      const keyboard = {
        inline_keyboard: [
          [
            { text: '✅ 已处理', callback_data: `cs_done_${messageId}` },
            { text: '📝 回复', callback_data: `cs_reply_${messageId}` }
          ]
        ]
      };

      // 发送到Telegram
      if (this.botToken && this.botToken !== 'your_bot_token_here' && this.adminChatId && this.adminChatId !== 'your_admin_chat_id_here') {
        try {
          await this.sendTelegramMessage(this.adminChatId, telegramMessage, keyboard);

          // 更新消息状态
          await knex('customer_service_messages')
            .where({ id: messageId })
            .update({
              status: 'sent',
              sent_at: knex.fn.now()
            });

          this.logger.log(`客服消息已发送到Telegram: ${messageId}`);
        } catch (error) {
          this.logger.warn(`Telegram发送失败，消息已保存到数据库: ${error.message}`);
          // 即使Telegram发送失败，消息也已保存到数据库
        }
      } else {
        this.logger.warn('Telegram配置未完成，消息已保存到数据库，等待配置后发送');
      }

      return {
        success: true,
        message_id: messageId,
        session_id: sessionId,
        message: '消息已发送，客服将尽快回复'
      };

    } catch (error) {
      this.logger.error(`发送客服消息失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 获取会话历史
   */
  async getSessionHistory(sessionId: string): Promise<any[]> {
    const knex = this.databaseService.getKnex();
    
    return knex('customer_service_messages')
      .where({ session_id: sessionId })
      .orderBy('created_at', 'asc')
      .select('*');
  }

  /**
   * 处理Telegram回调
   */
  async handleTelegramCallback(callbackQuery: any): Promise<void> {
    try {
      const data = callbackQuery.data;
      const chatId = callbackQuery.message.chat.id;

      if (data.startsWith('cs_done_')) {
        const messageId = parseInt(data.replace('cs_done_', ''));
        await this.markMessageAsDone(messageId);
        await this.answerCallbackQuery(callbackQuery.id, '✅ 已标记为已处理');
      } else if (data.startsWith('cs_reply_')) {
        const messageId = parseInt(data.replace('cs_reply_', ''));
        await this.answerCallbackQuery(callbackQuery.id, '💬 请直接回复此消息');
      }

    } catch (error) {
      this.logger.error(`处理Telegram回调失败: ${error.message}`);
    }
  }

  /**
   * 标记消息为已处理
   */
  private async markMessageAsDone(messageId: number): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    await knex('customer_service_messages')
      .where({ id: messageId })
      .update({ 
        status: 'completed',
        completed_at: knex.fn.now()
      });
  }

  /**
   * 发送Telegram消息
   */
  private async sendTelegramMessage(chatId: string, text: string, replyMarkup?: any): Promise<void> {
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
      throw error;
    }
  }

  /**
   * 回答回调查询
   */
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

  /**
   * 生成会话ID
   */
  private generateSessionId(): string {
    return `CS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 获取客服统计
   */
  async getStatistics(days: number = 7): Promise<any> {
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

    const avgResponseTime: any = await knex('customer_service_messages')
      .where('created_at', '>=', startDate)
      .whereNotNull('completed_at')
      .select(
        knex.raw('AVG(TIMESTAMPDIFF(MINUTE, created_at, completed_at)) as avg_minutes')
      )
      .first();

    return {
      total: total?.count || 0,
      by_status: byStatus,
      avg_response_time_minutes: avgResponseTime?.avg_minutes || 0,
      period_days: days
    };
  }

  /**
   * 创建或更新客服配置
   */
  async upsertCustomerServiceConfig(configData: any): Promise<any> {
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
    } else {
      const [id] = await knex('customer_services').insert({
        ...configData,
        created_at: knex.fn.now(),
        updated_at: knex.fn.now()
      });
      return { id, ...configData };
    }
  }

  /**
   * 获取所有客服配置（管理端）
   */
  async getAllCustomerServices(): Promise<any[]> {
    const knex = this.databaseService.getKnex();
    
    return knex('customer_services')
      .orderBy('display_order', 'asc')
      .select('*');
  }

  /**
   * 更新客服配置
   */
  async updateCustomerService(id: number, updateData: any): Promise<any> {
    const knex = this.databaseService.getKnex();
    
    await knex('customer_services')
      .where({ id })
      .update({
        ...updateData,
        updated_at: knex.fn.now()
      });

    return knex('customer_services').where({ id }).first();
  }

  /**
   * 删除客服配置
   */
  async deleteCustomerService(id: number): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    await knex('customer_services')
      .where({ id })
      .delete();
  }
}

