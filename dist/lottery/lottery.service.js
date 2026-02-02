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
var LotteryService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LotteryService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const telegram_lottery_service_1 = require("./telegram-lottery.service");
const lottery_draw_service_1 = require("./lottery-draw.service");
const type_helpers_1 = require("../utils/type-helpers");
let LotteryService = LotteryService_1 = class LotteryService {
    constructor(databaseService, telegramLotteryService, lotteryDrawService) {
        this.databaseService = databaseService;
        this.telegramLotteryService = telegramLotteryService;
        this.lotteryDrawService = lotteryDrawService;
        this.logger = new common_1.Logger(LotteryService_1.name);
    }
    async create(createLotteryDto, createdBy) {
        const knex = this.databaseService.getKnex();
        const trx = await knex.transaction();
        try {
            const totalProbability = createLotteryDto.prizes.reduce((sum, prize) => sum + prize.probability, 0);
            if (totalProbability > 100) {
                throw new common_1.BadRequestException('奖品概率总和不能超过100%');
            }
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
            if (createLotteryDto.type === 'instant' && createLotteryDto.auto_draw) {
                await this.updateStatus(lotteryId, 'active');
            }
            return {
                lottery_id: lotteryId,
                status: 'created'
            };
        }
        catch (error) {
            await trx.rollback();
            this.logger.error(`创建抽奖活动失败: ${error.message}`);
            throw error;
        }
    }
    async findAll(filterDto) {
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
            query = query.where(function () {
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
                total: (0, type_helpers_1.toNumber)(total),
                pages: Math.ceil((0, type_helpers_1.toNumber)(total) / limit)
            }
        };
    }
    async findOne(id) {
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
            throw new common_1.NotFoundException(`抽奖活动 ${id} 不存在`);
        }
        const prizes = await knex('lottery_prizes')
            .where('lottery_id', id)
            .orderBy('display_order', 'asc');
        const participantStats = await knex('lottery_participants')
            .where('lottery_id', id)
            .select([
            knex.raw('COUNT(DISTINCT user_id) as unique_participants'),
            knex.raw('SUM(entries) as total_entries')
        ])
            .first();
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
                unique_participants: (0, type_helpers_1.toNumber)(participantStats.unique_participants || 0),
                total_entries: (0, type_helpers_1.toNumber)(participantStats.total_entries || 0),
                total_winners: (0, type_helpers_1.toNumber)(winnerStats.total_winners || 0),
                claimed_winners: (0, type_helpers_1.toNumber)(winnerStats.claimed_winners || 0)
            }
        };
    }
    async update(id, updateLotteryDto) {
        const knex = this.databaseService.getKnex();
        const lottery = await knex('lotteries').where('id', id).first();
        if (!lottery) {
            throw new common_1.NotFoundException(`抽奖活动 ${id} 不存在`);
        }
        if (updateLotteryDto.status && lottery.status === 'completed') {
            throw new common_1.BadRequestException('已完成的抽奖活动不能修改状态');
        }
        await knex('lotteries').where('id', id).update(updateLotteryDto);
        if (updateLotteryDto.status === 'active' && lottery.status !== 'active') {
            await this.telegramLotteryService.notifyLotteryStart(id);
        }
        return { message: '抽奖活动更新成功' };
    }
    async participate(participateDto, userId, ipAddress, userAgent) {
        const knex = this.databaseService.getKnex();
        const trx = await knex.transaction();
        try {
            const lottery = await trx('lotteries').where('id', participateDto.lottery_id).first();
            if (!lottery) {
                throw new common_1.NotFoundException(`抽奖活动 ${participateDto.lottery_id} 不存在`);
            }
            if (lottery.status !== 'active') {
                throw new common_1.BadRequestException('抽奖活动未开始或已结束');
            }
            const now = new Date();
            if (lottery.start_time && new Date(lottery.start_time) > now) {
                throw new common_1.BadRequestException('抽奖活动尚未开始');
            }
            if (lottery.end_time && new Date(lottery.end_time) < now) {
                throw new common_1.BadRequestException('抽奖活动已结束');
            }
            const user = await trx('users').where('id', userId).first();
            if (lottery.eligible_user_levels) {
                const eligibleLevels = JSON.parse(lottery.eligible_user_levels);
                if (!eligibleLevels.includes(user.level || 'normal')) {
                    throw new common_1.BadRequestException('您的用户等级不符合参与条件');
                }
            }
            if (lottery.require_telegram_join && !participateDto.telegram_username) {
                throw new common_1.BadRequestException('需要加入Telegram频道才能参与');
            }
            const existingParticipation = await trx('lottery_participants')
                .where('lottery_id', participateDto.lottery_id)
                .where('user_id', userId)
                .first();
            if (existingParticipation && !lottery.allow_multiple_entries) {
                throw new common_1.BadRequestException('您已经参与过此抽奖活动');
            }
            const entries = participateDto.entries || 1;
            if (existingParticipation) {
                const totalEntries = existingParticipation.entries + entries;
                if (totalEntries > lottery.max_entries_per_user) {
                    throw new common_1.BadRequestException(`超过最大参与次数限制 (${lottery.max_entries_per_user})`);
                }
            }
            const currentParticipants = await trx('lottery_participants')
                .where('lottery_id', participateDto.lottery_id)
                .countDistinct('user_id as count')
                .first();
            if ((0, type_helpers_1.toNumber)(currentParticipants.count) >= lottery.max_participants && !existingParticipation) {
                throw new common_1.BadRequestException('参与人数已满');
            }
            if (lottery.participation_method === 'paid' && lottery.participation_cost > 0) {
                const totalCost = lottery.participation_cost * entries;
                const wallet = await trx('wallets').where('user_id', userId).first();
                if (!wallet || wallet.balance < totalCost) {
                    throw new common_1.BadRequestException('余额不足');
                }
                await trx('wallets').where('user_id', userId).decrement('balance', totalCost);
                await trx('wallet_transactions').insert({
                    wallet_id: wallet.id,
                    type: 'expense',
                    amount: totalCost,
                    description: `参与抽奖: ${lottery.title}`,
                    reference_type: 'lottery_participation',
                    reference_id: participateDto.lottery_id
                });
            }
            if (existingParticipation) {
                await trx('lottery_participants')
                    .where('id', existingParticipation.id)
                    .increment('entries', entries);
            }
            else {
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
            if (lottery.type === 'instant' && lottery.auto_draw) {
                const newParticipantCount = (0, type_helpers_1.toNumber)(currentParticipants.count) + (existingParticipation ? 0 : 1);
                if (newParticipantCount >= lottery.max_participants) {
                    setTimeout(() => this.drawLottery({ lottery_id: participateDto.lottery_id }), 1000);
                }
            }
            return {
                message: '参与成功',
                entries: entries,
                total_entries: (existingParticipation?.entries || 0) + entries
            };
        }
        catch (error) {
            await trx.rollback();
            throw error;
        }
    }
    async drawLottery(drawLotteryDto, drawnBy) {
        const knex = this.databaseService.getKnex();
        const trx = await knex.transaction();
        try {
            const lottery = await trx('lotteries').where('id', drawLotteryDto.lottery_id).first();
            if (!lottery) {
                throw new common_1.NotFoundException(`抽奖活动 ${drawLotteryDto.lottery_id} 不存在`);
            }
            if (lottery.status === 'completed') {
                throw new common_1.BadRequestException('抽奖活动已完成');
            }
            const participants = await trx('lottery_participants')
                .where('lottery_id', drawLotteryDto.lottery_id)
                .select(['user_id', 'entries']);
            if (participants.length === 0) {
                throw new common_1.BadRequestException('没有参与者，无法开奖');
            }
            const prizes = await trx('lottery_prizes')
                .where('lottery_id', drawLotteryDto.lottery_id)
                .where('remaining_quantity', '>', 0)
                .orderBy('probability', 'desc');
            if (prizes.length === 0) {
                throw new common_1.BadRequestException('没有可用奖品');
            }
            const { winners, drawData } = await this.lotteryDrawService.performDraw(participants, prizes, drawLotteryDto.commit_hash, drawLotteryDto.reveal_secret);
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
            for (const winner of winners) {
                await trx('lottery_winners').insert({
                    lottery_id: drawLotteryDto.lottery_id,
                    user_id: winner.user_id,
                    prize_id: winner.prize_id,
                    winning_number: winner.winning_number
                });
                await trx('lottery_prizes')
                    .where('id', winner.prize_id)
                    .decrement('remaining_quantity', 1);
                await this.distributePrize(winner, trx);
            }
            await trx('lotteries')
                .where('id', drawLotteryDto.lottery_id)
                .update({
                status: 'completed',
                drawn_at: new Date(),
                commit_hash: drawData.commit_hash,
                reveal_secret: drawData.reveal_secret
            });
            await trx.commit();
            await this.telegramLotteryService.notifyLotteryResults(drawLotteryDto.lottery_id, winners);
            return {
                draw_id: drawId,
                winners: winners.length,
                draw_data: drawData,
                message: '开奖完成'
            };
        }
        catch (error) {
            await trx.rollback();
            this.logger.error(`开奖失败: ${error.message}`);
            throw error;
        }
    }
    async getParticipants(filterDto) {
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
            query = query.where(function () {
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
    async getWinners(filterDto) {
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
    async claimPrize(claimPrizeDto, userId) {
        const knex = this.databaseService.getKnex();
        const winner = await knex('lottery_winners')
            .where('id', claimPrizeDto.winner_id)
            .where('user_id', userId)
            .first();
        if (!winner) {
            throw new common_1.NotFoundException('中奖记录不存在或无权限');
        }
        if (winner.is_claimed) {
            throw new common_1.BadRequestException('奖品已经领取过了');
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
    async getStatistics(filterDto) {
        const knex = this.databaseService.getKnex();
        const totalLotteries = await knex('lotteries').count('id as count').first();
        const activeLotteries = await knex('lotteries').where('status', 'active').count('id as count').first();
        const completedLotteries = await knex('lotteries').where('status', 'completed').count('id as count').first();
        const participantStats = await knex('lottery_participants')
            .select([
            knex.raw('COUNT(DISTINCT user_id) as unique_participants'),
            knex.raw('COUNT(*) as total_participations'),
            knex.raw('SUM(entries) as total_entries')
        ])
            .first();
        const prizeStats = await knex('lottery_winners')
            .leftJoin('lottery_prizes', 'lottery_winners.prize_id', 'lottery_prizes.id')
            .select([
            'lottery_prizes.type',
            knex.raw('COUNT(*) as count')
        ])
            .groupBy('lottery_prizes.type');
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
                total_lotteries: (0, type_helpers_1.toNumber)(totalLotteries.count),
                active_lotteries: (0, type_helpers_1.toNumber)(activeLotteries.count),
                completed_lotteries: (0, type_helpers_1.toNumber)(completedLotteries.count),
                unique_participants: (0, type_helpers_1.toNumber)(participantStats.unique_participants || 0),
                total_participations: (0, type_helpers_1.toNumber)(participantStats.total_participations || 0),
                total_entries: (0, type_helpers_1.toNumber)(participantStats.total_entries || 0),
                total_revenue: parseFloat(revenueStats.total_revenue || 0)
            },
            prize_distribution: prizeStats.map((stat) => ({
                type: stat.type,
                count: (0, type_helpers_1.toNumber)(stat.count),
                percentage: ((0, type_helpers_1.toNumber)(stat.count) / (0, type_helpers_1.toNumber)(participantStats.total_participations || 1)) * 100
            }))
        };
    }
    async distributePrize(winner, trx) {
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
                break;
            case 'subscription':
                break;
            case 'coupon':
                break;
            case 'physical':
                break;
        }
    }
    async updateStatus(lotteryId, status) {
        const knex = this.databaseService.getKnex();
        await knex('lotteries').where('id', lotteryId).update({ status });
    }
};
exports.LotteryService = LotteryService;
exports.LotteryService = LotteryService = LotteryService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        telegram_lottery_service_1.TelegramLotteryService,
        lottery_draw_service_1.LotteryDrawService])
], LotteryService);
//# sourceMappingURL=lottery.service.js.map