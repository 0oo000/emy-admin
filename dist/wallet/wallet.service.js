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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let WalletService = class WalletService {
    constructor(databaseService) {
        this.databaseService = databaseService;
    }
    async findByUserId(userId) {
        const knex = this.databaseService.getKnex();
        const wallet = await knex('wallet_accounts')
            .where('user_id', userId)
            .first();
        if (!wallet) {
            throw new common_1.NotFoundException(`Wallet for user ID ${userId} not found`);
        }
        return wallet;
    }
    async createBalanceAdjustment(createDto) {
        const knex = this.databaseService.getKnex();
        const user = await knex('users').where('id', createDto.user_id).first();
        if (!user) {
            throw new common_1.NotFoundException('用户不存在');
        }
        let wallet = await knex('wallet_accounts')
            .where({ user_id: createDto.user_id, role_type: 'user' })
            .first();
        if (!wallet) {
            const [walletId] = await knex('wallet_accounts').insert({
                user_id: createDto.user_id,
                role_type: 'user',
                balance: 0,
                frozen_balance: 0,
                currency: 'CNY',
                status: 'normal',
                created_at: knex.fn.now(),
                updated_at: knex.fn.now()
            });
            wallet = await knex('wallet_accounts').where('id', walletId).first();
        }
        const currentBalance = parseFloat(wallet.balance || 0);
        const adjustmentAmount = parseFloat(createDto.amount);
        let newBalance;
        if (createDto.type === 'increase') {
            newBalance = currentBalance + adjustmentAmount;
        }
        else {
            newBalance = currentBalance - adjustmentAmount;
            if (newBalance < 0) {
                throw new Error('余额不足');
            }
        }
        const [id] = await knex('balance_adjustments').insert({
            user_id: createDto.user_id,
            type: createDto.type,
            amount: adjustmentAmount,
            before_balance: currentBalance,
            after_balance: newBalance,
            reason: createDto.reason,
            description: createDto.description,
            reference_type: 'manual',
            operator_id: 1,
            approval_status: adjustmentAmount >= 1000 ? 'pending' : 'approved',
            created_at: knex.fn.now(),
            updated_at: knex.fn.now()
        });
        if (adjustmentAmount < 1000) {
            await knex('wallet_accounts')
                .where({ user_id: createDto.user_id, role_type: 'user' })
                .update({
                balance: newBalance,
                updated_at: knex.fn.now()
            });
            await knex('wallet_transactions').insert({
                wallet_account_id: wallet.id,
                type: createDto.type === 'increase' ? 'admin_credit' : 'admin_debit',
                amount: adjustmentAmount,
                balance_before: currentBalance,
                balance_after: newBalance,
                reference_id: id.toString(),
                reference_type: 'balance_adjustment',
                description: createDto.description,
                created_at: knex.fn.now(),
                updated_at: knex.fn.now()
            });
            await knex('balance_adjustments')
                .where('id', id)
                .update({
                approved_at: knex.fn.now(),
                approved_by: 1,
                approval_status: 'approved'
            });
        }
        const adjustment = await knex('balance_adjustments')
            .where('id', id)
            .first();
        return adjustment;
    }
    async getBalanceAdjustments(params) {
        const knex = this.databaseService.getKnex();
        const { page, limit, status } = params;
        const offset = (page - 1) * limit;
        let query = knex('balance_adjustments')
            .select('balance_adjustments.*', 'users.email as user_email')
            .leftJoin('users', 'balance_adjustments.user_id', 'users.id')
            .orderBy('balance_adjustments.created_at', 'desc');
        if (status) {
            query = query.where('balance_adjustments.approval_status', status);
        }
        const [adjustments, [{ total }]] = await Promise.all([
            query.clone().limit(limit).offset(offset),
            query.clone().count('* as total')
        ]);
        return {
            adjustments,
            total: Number(total),
            page,
            limit
        };
    }
    async getPendingAdjustments() {
        const knex = this.databaseService.getKnex();
        const adjustments = await knex('balance_adjustments')
            .select('balance_adjustments.*', 'users.email as user_email')
            .leftJoin('users', 'balance_adjustments.user_id', 'users.id')
            .where('balance_adjustments.approval_status', 'pending')
            .orderBy('balance_adjustments.created_at', 'desc');
        return adjustments;
    }
};
exports.WalletService = WalletService;
exports.WalletService = WalletService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], WalletService);
//# sourceMappingURL=wallet.service.js.map