import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import {
  CreateLotteryDto,
  UpdateLotteryDto,
  ParticipateDto,
  DrawLotteryDto,
  LotteryFilterDto,
  ParticipantFilterDto,
  WinnerFilterDto,
  ClaimPrizeDto,
  LotteryStatisticsDto
} from './dto/lottery.dto';
import { TelegramLotteryService } from './telegram-lottery.service';
import { LotteryDrawService } from './lottery-draw.service';
import * as crypto from 'crypto';
import { toNumber, firstOrDefault } from '../utils/type-helpers';

@Injectable()
export class LotteryService {
  private readonly logger = new Logger(LotteryService.name);

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly telegramLotteryService: TelegramLotteryService,
    private readonly lotteryDrawService: LotteryDrawService,
  ) {}

  async create(createLotteryDto: CreateLotteryDto, createdBy: number): Promise<any> {
    const knex = this.databaseService.getKnex();
    const trx = await knex.transaction();

    try {
      // 验证奖品概率总和
      const totalProbability = createLotteryDto.prizes.reduce((sum, prize) => sum + prize.probability, 0);
      if (totalProbability > 100) {
        throw new BadRequestException('奖品概率总和不能超过100%');
      }

      // 创建抽奖活动
      const [lotteryId] = await trx('lotteries').insert({
        title: createLotteryDto.title,
        description: createLotteryDto.description,
        type: createLotteryDto.type,
        participation_method: createLotteryDto.participation_method,
        participation_cost: createLotteryDto.participation_cost,
        max_participants: createLotteryDto.max_participants,
        start_time: createLotteryDto.start_time,
        end_time: createLotteryDto.end_time,
        duration_minutes: createLotteryDto.duration_minutes,
        auto_draw: createLotteryDto.auto_draw || false,
        allow_multiple_entries: createLotteryDto.allow_multiple_entries || false,
        max_entries_per_user: createLotteryDto.max_entries_per_user || 1,
        eligible_user_levels: createLotteryDto.eligible_user_levels ? JSON.stringify(createLotteryDto.eligible_user_levels) : null,
        rules: createLotteryDto.rules,
        telegram_channel: createLotteryDto.telegram_channel,
        require_telegram_join: createLotteryDto.require_telegram_join || false,
        created_by: createdBy,
        status: 'draft'
      });

      // 创建奖品
      for (const [index, prize] of createLotteryDto.prizes.entries()) {
        await trx('lottery_prizes').insert({
          lottery_id: lotteryId,
          name: prize.name,
          description: prize.description,
          type: prize.type,
          value: prize.value,
          quantity: prize.quantity,
          remaining_quantity: prize.quantity,
          probability: prize.probability,
          image_url: prize.image_url,
          is_grand_prize: prize.is_grand_prize || false,
          display_order: prize.display_order || index + 1
        });
      }

      await trx.commit();

      // 如果是即时抽奖且设置了自动开始，则激活
      if (createLotteryDto.type === 'instant' && createLotteryDto.auto_draw) {
        await this.updateStatus(lotteryId, 'active');
      }

      return {
        lottery_id: lotteryId,
        status: 'created'
      };

    } catch (error) {
      await trx.rollback();
      this.logger.error(`创建抽奖活动失败: ${error.message}`);
      throw error;
    }
  }

  async findAll(filterDto: LotteryFilterDto): Promise<any> {
    const knex = this.databaseService.getKnex();
    
    let query = knex('lotteries')
      .select([
        'lotteries.*',
        'users.email as creator_email',
        knex.raw('COUNT(DISTINCT lottery_participants.user_id) as participant_count'),
        knex.raw('COUNT(DISTINCT lottery_winners.id) as winner_count'),
        knex.raw('SUM(lottery_prizes.quantity) as total_prizes')
      ])
      .leftJoin('users', 'lotteries.created_by', 'users.id')
      .leftJoin('lottery_participants', 'lotteries.id', 'lottery_participants.lottery_id')
      .leftJoin('lottery_winners', 'lotteries.id', 'lottery_winners.lottery_id')
      .leftJoin('lottery_prizes', 'lotteries.id', 'lottery_prizes.lottery_id')
      .groupBy([
        'lotteries.id',
        'lotteries.title',
        'lotteries.description',
        'lotteries.type',
        'lotteries.status',
        'lotteries.participation_method',
        'lotteries.participation_cost',
        'lotteries.max_participants',
        'lotteries.start_time',
        'lotteries.end_time',
        'lotteries.created_at',
        'users.email'
      ]);

    // 应用过滤条件
    if (filterDto.status) {
      query = query.where('lotteries.status', filterDto.status);
    }

    if (filterDto.type) {
      query = query.where('lotteries.type', filterDto.type);
    }

    if (filterDto.participation_method) {
      query = query.where('lotteries.participation_method', filterDto.participation_method);
    }

    if (filterDto.search) {
      query = query.where(function() {
        this.where('lotteries.title', 'like', `%${filterDto.search}%`)
            .orWhere('lotteries.description', 'like', `%${filterDto.search}%`);
      });
    }

    if (filterDto.start_date) {
      query = query.where('lotteries.created_at', '>=', filterDto.start_date);
    }

    if (filterDto.end_date) {
      query = query.where('lotteries.created_at', '<=', filterDto.end_date);
    }

    // 分页
    const page = filterDto.page || 1;
    const limit = filterDto.limit || 20;
    const offset = (page - 1) * limit;

    const totalQuery = query.clone().clearSelect().clearGroup().count('lotteries.id as total');
    const [{ total }] = await totalQuery;

    const lotteries = await query
      .orderBy('lotteries.created_at', 'desc')
      .limit(limit)
      .offset(offset);

    return {
      lotteries: lotteries.map(lottery => ({
        ...lottery,
        eligible_user_levels: lottery.eligible_user_levels ? JSON.parse(lottery.eligible_user_levels) : null
      })),
      pagination: {
        page,
        limit,
        total: toNumber(total),
        pages: Math.ceil(toNumber(total) / limit)
      }
    };
  }

  async findOne(id: number): Promise<any> {
    const knex = this.databaseService.getKnex();

    const lottery = await knex('lotteries')
      .select([
        'lotteries.*',
        'users.email as creator_email'
      ])
      .leftJoin('users', 'lotteries.created_by', 'users.id')
      .where('lotteries.id', id)
      .first();

    if (!lottery) {
      throw new NotFoundException(`抽奖活动 ${id} 不存在`);
    }

    // 获取奖品列表
    const prizes = await knex('lottery_prizes')
      .where('lottery_id', id)
      .orderBy('display_order', 'asc');

    // 获取参与统计
    const participantStats = await knex('lottery_participants')
      .where('lottery_id', id)
      .select([
        knex.raw('COUNT(DISTINCT user_id) as unique_participants'),
        knex.raw('SUM(entries) as total_entries')
      ])
      .first();

    // 获取中奖统计
    const winnerStats = await knex('lottery_winners')
      .where('lottery_id', id)
      .select([
        knex.raw('COUNT(*) as total_winners'),
        knex.raw('COUNT(CASE WHEN is_claimed = true THEN 1 END) as claimed_winners')
      ])
      .first();

    return {
      ...lottery,
      eligible_user_levels: lottery.eligible_user_levels ? JSON.parse(lottery.eligible_user_levels) : null,
      prizes,
      statistics: {
        unique_participants: toNumber((participantStats as any).unique_participants || 0),
        total_entries: toNumber((participantStats as any).total_entries || 0),
        total_winners: toNumber((winnerStats as any).total_winners || 0),
        claimed_winners: toNumber((winnerStats as any).claimed_winners || 0)
      }
    };
  }

  async update(id: number, updateLotteryDto: UpdateLotteryDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    const lottery = await knex('lotteries').where('id', id).first();
    if (!lottery) {
      throw new NotFoundException(`抽奖活动 ${id} 不存在`);
    }

    // 检查状态变更是否合法
    if (updateLotteryDto.status && lottery.status === 'completed') {
      throw new BadRequestException('已完成的抽奖活动不能修改状态');
    }

    await knex('lotteries').where('id', id).update(updateLotteryDto);

    // 如果状态变更为active，发送Telegram通知
    if (updateLotteryDto.status === 'active' && lottery.status !== 'active') {
      await this.telegramLotteryService.notifyLotteryStart(id);
    }

    return { message: '抽奖活动更新成功' };
  }

  async participate(participateDto: ParticipateDto, userId: number, ipAddress?: string, userAgent?: string): Promise<any> {
    const knex = this.databaseService.getKnex();
    const trx = await knex.transaction();

    try {
      const lottery = await trx('lotteries').where('id', participateDto.lottery_id).first();
      if (!lottery) {
        throw new NotFoundException(`抽奖活动 ${participateDto.lottery_id} 不存在`);
      }

      // 检查抽奖状态
      if (lottery.status !== 'active') {
        throw new BadRequestException('抽奖活动未开始或已结束');
      }

      // 检查时间限制
      const now = new Date();
      if (lottery.start_time && new Date(lottery.start_time) > now) {
        throw new BadRequestException('抽奖活动尚未开始');
      }
      if (lottery.end_time && new Date(lottery.end_time) < now) {
        throw new BadRequestException('抽奖活动已结束');
      }

      // 检查参与资格
      const user = await trx('users').where('id', userId).first();
      if (lottery.eligible_user_levels) {
        const eligibleLevels = JSON.parse(lottery.eligible_user_levels);
        if (!eligibleLevels.includes(user.level || 'normal')) {
          throw new BadRequestException('您的用户等级不符合参与条件');
        }
      }

      // 检查是否需要加入Telegram频道
      if (lottery.require_telegram_join && !participateDto.telegram_username) {
        throw new BadRequestException('需要加入Telegram频道才能参与');
      }

      // 检查重复参与
      const existingParticipation = await trx('lottery_participants')
        .where('lottery_id', participateDto.lottery_id)
        .where('user_id', userId)
        .first();

      if (existingParticipation && !lottery.allow_multiple_entries) {
        throw new BadRequestException('您已经参与过此抽奖活动');
      }

      // 检查参与次数限制
      const entries = participateDto.entries || 1;
      if (existingParticipation) {
        const totalEntries = existingParticipation.entries + entries;
        if (totalEntries > lottery.max_entries_per_user) {
          throw new BadRequestException(`超过最大参与次数限制 (${lottery.max_entries_per_user})`);
        }
      }

      // 检查参与人数限制
      const currentParticipants = await trx('lottery_participants')
        .where('lottery_id', participateDto.lottery_id)
        .countDistinct('user_id as count')
        .first();

      if (toNumber((currentParticipants as any).count) >= lottery.max_participants && !existingParticipation) {
        throw new BadRequestException('参与人数已满');
      }

      // 检查费用和余额
      if (lottery.participation_method === 'paid' && lottery.participation_cost > 0) {
        const totalCost = lottery.participation_cost * entries;
        const wallet = await trx('wallets').where('user_id', userId).first();
        if (!wallet || wallet.balance < totalCost) {
          throw new BadRequestException('余额不足');
        }

        // 扣除费用
        await trx('wallets').where('user_id', userId).decrement('balance', totalCost);

        // 记录交易
        await trx('wallet_transactions').insert({
          wallet_id: wallet.id,
          type: 'expense',
          amount: totalCost,
          description: `参与抽奖: ${lottery.title}`,
          reference_type: 'lottery_participation',
          reference_id: participateDto.lottery_id
        });
      }

      // 记录参与
      if (existingParticipation) {
        await trx('lottery_participants')
          .where('id', existingParticipation.id)
          .increment('entries', entries);
      } else {
        await trx('lottery_participants').insert({
          lottery_id: participateDto.lottery_id,
          user_id: userId,
          entries,
          telegram_username: participateDto.telegram_username,
          referral_code: participateDto.referral_code,
          ip_address: ipAddress,
          user_agent: userAgent,
          participated_at: new Date()
        });
      }

      await trx.commit();

      // 如果是即时抽奖且达到参与人数，自动开奖
      if (lottery.type === 'instant' && lottery.auto_draw) {
        const newParticipantCount = toNumber((currentParticipants as any).count) + (existingParticipation ? 0 : 1);
        if (newParticipantCount >= lottery.max_participants) {
          setTimeout(() => this.drawLottery({ lottery_id: participateDto.lottery_id }), 1000);
        }
      }

      return {
        message: '参与成功',
        entries: entries,
        total_entries: (existingParticipation?.entries || 0) + entries
      };

    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async drawLottery(drawLotteryDto: DrawLotteryDto, drawnBy?: number): Promise<any> {
    const knex = this.databaseService.getKnex();
    const trx = await knex.transaction();

    try {
      const lottery = await trx('lotteries').where('id', drawLotteryDto.lottery_id).first();
      if (!lottery) {
        throw new NotFoundException(`抽奖活动 ${drawLotteryDto.lottery_id} 不存在`);
      }

      if (lottery.status === 'completed') {
        throw new BadRequestException('抽奖活动已完成');
      }

      // 获取所有参与者
      const participants = await trx('lottery_participants')
        .where('lottery_id', drawLotteryDto.lottery_id)
        .select(['user_id', 'entries']);

      if (participants.length === 0) {
        throw new BadRequestException('没有参与者，无法开奖');
      }

      // 获取奖品列表
      const prizes = await trx('lottery_prizes')
        .where('lottery_id', drawLotteryDto.lottery_id)
        .where('remaining_quantity', '>', 0)
        .orderBy('probability', 'desc');

      if (prizes.length === 0) {
        throw new BadRequestException('没有可用奖品');
      }

      // 使用Commit-Reveal方案生成随机数
      const { winners, drawData } = await this.lotteryDrawService.performDraw(
        participants,
        prizes,
        drawLotteryDto.commit_hash,
        drawLotteryDto.reveal_secret
      );

      // 记录开奖信息
      const [drawId] = await trx('lottery_draws').insert({
        lottery_id: drawLotteryDto.lottery_id,
        commit_hash: drawData.commit_hash,
        reveal_secret: drawData.reveal_secret,
        random_seed: drawData.random_seed,
        draw_algorithm: 'commit_reveal_weighted',
        draw_data: JSON.stringify(drawData),
        drawn_by: drawnBy,
        drawn_at: new Date(),
        is_verified: true
      });

      // 记录中奖者
      for (const winner of winners) {
        await trx('lottery_winners').insert({
          lottery_id: drawLotteryDto.lottery_id,
          user_id: winner.user_id,
          prize_id: winner.prize_id,
          winning_number: winner.winning_number
        });

        // 更新奖品剩余数量
        await trx('lottery_prizes')
          .where('id', winner.prize_id)
          .decrement('remaining_quantity', 1);

        // 自动发放奖品
        await this.distributePrize(winner, trx);
      }

      // 更新抽奖状态
      await trx('lotteries')
        .where('id', drawLotteryDto.lottery_id)
        .update({
          status: 'completed',
          drawn_at: new Date(),
          commit_hash: drawData.commit_hash,
          reveal_secret: drawData.reveal_secret
        });

      await trx.commit();

      // 发送Telegram通知
      await this.telegramLotteryService.notifyLotteryResults(drawLotteryDto.lottery_id, winners);

      return {
        draw_id: drawId,
        winners: winners.length,
        draw_data: drawData,
        message: '开奖完成'
      };

    } catch (error) {
      await trx.rollback();
      this.logger.error(`开奖失败: ${error.message}`);
      throw error;
    }
  }

  async getParticipants(filterDto: ParticipantFilterDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    let query = knex('lottery_participants')
      .select([
        'lottery_participants.*',
        'users.email',
        'users.username'
      ])
      .leftJoin('users', 'lottery_participants.user_id', 'users.id')
      .where('lottery_participants.lottery_id', filterDto.lottery_id);

    if (filterDto.search) {
      query = query.where(function() {
        this.where('users.email', 'like', `%${filterDto.search}%`)
            .orWhere('users.username', 'like', `%${filterDto.search}%`)
            .orWhere('lottery_participants.telegram_username', 'like', `%${filterDto.search}%`);
      });
    }

    const page = filterDto.page || 1;
    const limit = filterDto.limit || 20;
    const offset = (page - 1) * limit;

    const totalQuery = query.clone().count('lottery_participants.id as total');
    const [{ total }] = await totalQuery;

    const participants = await query
      .orderBy('lottery_participants.participated_at', 'desc')
      .limit(limit)
      .offset(offset);

    return {
      participants,
      pagination: {
        page,
        limit,
        total: parseInt(total),
        pages: Math.ceil(total / limit)
      }
    };
  }

  async getWinners(filterDto: WinnerFilterDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    let query = knex('lottery_winners')
      .select([
        'lottery_winners.*',
        'users.email',
        'users.username',
        'lotteries.title as lottery_title',
        'lottery_prizes.name as prize_name',
        'lottery_prizes.type as prize_type',
        'lottery_prizes.value as prize_value'
      ])
      .leftJoin('users', 'lottery_winners.user_id', 'users.id')
      .leftJoin('lotteries', 'lottery_winners.lottery_id', 'lotteries.id')
      .leftJoin('lottery_prizes', 'lottery_winners.prize_id', 'lottery_prizes.id');

    if (filterDto.lottery_id) {
      query = query.where('lottery_winners.lottery_id', filterDto.lottery_id);
    }

    if (filterDto.user_id) {
      query = query.where('lottery_winners.user_id', filterDto.user_id);
    }

    if (filterDto.prize_type) {
      query = query.where('lottery_prizes.type', filterDto.prize_type);
    }

    if (filterDto.is_claimed !== undefined) {
      query = query.where('lottery_winners.is_claimed', filterDto.is_claimed);
    }

    if (filterDto.start_date) {
      query = query.where('lottery_winners.created_at', '>=', filterDto.start_date);
    }

    if (filterDto.end_date) {
      query = query.where('lottery_winners.created_at', '<=', filterDto.end_date);
    }

    const page = filterDto.page || 1;
    const limit = filterDto.limit || 20;
    const offset = (page - 1) * limit;

    const totalQuery = query.clone().count('lottery_winners.id as total');
    const [{ total }] = await totalQuery;

    const winners = await query
      .orderBy('lottery_winners.created_at', 'desc')
      .limit(limit)
      .offset(offset);

    return {
      winners,
      pagination: {
        page,
        limit,
        total: parseInt(total),
        pages: Math.ceil(total / limit)
      }
    };
  }

  async claimPrize(claimPrizeDto: ClaimPrizeDto, userId: number): Promise<any> {
    const knex = this.databaseService.getKnex();

    const winner = await knex('lottery_winners')
      .where('id', claimPrizeDto.winner_id)
      .where('user_id', userId)
      .first();

    if (!winner) {
      throw new NotFoundException('中奖记录不存在或无权限');
    }

    if (winner.is_claimed) {
      throw new BadRequestException('奖品已经领取过了');
    }

    await knex('lottery_winners')
      .where('id', claimPrizeDto.winner_id)
      .update({
        is_claimed: true,
        claimed_at: new Date(),
        delivery_address: claimPrizeDto.delivery_address,
        contact_info: claimPrizeDto.contact_info,
        notes: claimPrizeDto.notes
      });

    return { message: '奖品领取成功' };
  }

  async getStatistics(filterDto: LotteryStatisticsDto): Promise<any> {
    const knex = this.databaseService.getKnex();

    // 基础统计
    const totalLotteries = await knex('lotteries').count('id as count').first();
    const activeLotteries = await knex('lotteries').where('status', 'active').count('id as count').first();
    const completedLotteries = await knex('lotteries').where('status', 'completed').count('id as count').first();

    // 参与统计
    const participantStats = await knex('lottery_participants')
      .select([
        knex.raw('COUNT(DISTINCT user_id) as unique_participants'),
        knex.raw('COUNT(*) as total_participations'),
        knex.raw('SUM(entries) as total_entries')
      ])
      .first();

    // 奖品统计
    const prizeStats = await knex('lottery_winners')
      .leftJoin('lottery_prizes', 'lottery_winners.prize_id', 'lottery_prizes.id')
      .select([
        'lottery_prizes.type',
        knex.raw('COUNT(*) as count')
      ])
      .groupBy('lottery_prizes.type');

    // 收入统计
    const revenueStats = await knex('wallet_transactions')
      .where('reference_type', 'lottery_participation')
      .where('type', 'expense')
      .select([
        knex.raw('SUM(amount) as total_revenue'),
        knex.raw('COUNT(*) as total_transactions')
      ])
      .first();

    return {
      overview: {
        total_lotteries: toNumber((totalLotteries as any).count),
        active_lotteries: toNumber((activeLotteries as any).count),
        completed_lotteries: toNumber((completedLotteries as any).count),
        unique_participants: toNumber((participantStats as any).unique_participants || 0),
        total_participations: toNumber((participantStats as any).total_participations || 0),
        total_entries: toNumber((participantStats as any).total_entries || 0),
        total_revenue: parseFloat((revenueStats as any).total_revenue || 0)
      },
      prize_distribution: prizeStats.map((stat: any) => ({
        type: stat.type,
        count: toNumber(stat.count),
        percentage: (toNumber(stat.count) / toNumber((participantStats as any).total_participations || 1)) * 100
      }))
    };
  }

  private async distributePrize(winner: any, trx: any): Promise<void> {
    const prize = await trx('lottery_prizes').where('id', winner.prize_id).first();
    const user = await trx('users').where('id', winner.user_id).first();

    switch (prize.type) {
      case 'balance':
        const amount = parseFloat(prize.value);
        const wallet = await trx('wallets').where('user_id', winner.user_id).first();
        if (wallet) {
          await trx('wallets').where('id', wallet.id).increment('balance', amount);
          await trx('wallet_transactions').insert({
            wallet_id: wallet.id,
            type: 'income',
            amount,
            description: `抽奖奖品: ${prize.name}`,
            reference_type: 'lottery_prize',
            reference_id: winner.id
          });
        }
        break;

      case 'emby_account':
        // 创建Emby账户的逻辑
        break;

      case 'subscription':
        // 延长订阅的逻辑
        break;

      case 'coupon':
        // 发放优惠券的逻辑
        break;

      case 'physical':
        // 实物奖品需要手动处理
        break;
    }
  }

  private async updateStatus(lotteryId: number, status: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    await knex('lotteries').where('id', lotteryId).update({ status });
  }
}
