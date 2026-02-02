import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class WalletService {
  constructor(private readonly databaseService: DatabaseService) {}

  async findByUserId(userId: number) {
    const knex = this.databaseService.getKnex();

    const wallet = await knex('wallet_accounts')
      .where('user_id', userId)
      .first();

    if (!wallet) {
      throw new NotFoundException(`Wallet for user ID ${userId} not found`);
    }

    return wallet;
  }

  async createBalanceAdjustment(createDto: any) {
    const knex = this.databaseService.getKnex();

    // 检查用户是否存在
    const user = await knex('users').where('id', createDto.user_id).first();
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    // 获取或创建钱包账户
    let wallet = await knex('wallet_accounts')
      .where({ user_id: createDto.user_id, role_type: 'user' })
      .first();

    if (!wallet) {
      // 如果钱包不存在，创建一个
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

    // 获取当前余额
    const currentBalance = parseFloat(wallet.balance || 0);
    const adjustmentAmount = parseFloat(createDto.amount);

    // 计算调整后的余额
    let newBalance;
    if (createDto.type === 'increase') {
      newBalance = currentBalance + adjustmentAmount;
    } else {
      newBalance = currentBalance - adjustmentAmount;
      // 检查余额是否足够
      if (newBalance < 0) {
        throw new Error('余额不足');
      }
    }

    // 创建余额调整记录
    const [id] = await knex('balance_adjustments').insert({
      user_id: createDto.user_id,
      type: createDto.type,
      amount: adjustmentAmount,
      before_balance: currentBalance,
      after_balance: newBalance,
      reason: createDto.reason,
      description: createDto.description,
      reference_type: 'manual',
      operator_id: 1, // TODO: 从当前用户获取
      approval_status: adjustmentAmount >= 1000 ? 'pending' : 'approved', // 金额>=1000需要审批
      created_at: knex.fn.now(),
      updated_at: knex.fn.now()
    });

    // 如果金额<1000，自动批准并更新余额
    if (adjustmentAmount < 1000) {
      // 更新钱包账户余额
      await knex('wallet_accounts')
        .where({ user_id: createDto.user_id, role_type: 'user' })
        .update({
          balance: newBalance,
          updated_at: knex.fn.now()
        });

      // 创建钱包交易记录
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

      // 更新余额调整记录为已批准
      await knex('balance_adjustments')
        .where('id', id)
        .update({
          approved_at: knex.fn.now(),
          approved_by: 1, // TODO: 从当前用户获取
          approval_status: 'approved'
        });
    }

    // 返回创建的记录
    const adjustment = await knex('balance_adjustments')
      .where('id', id)
      .first();

    return adjustment;
  }

  async getBalanceAdjustments(params: { page: number; limit: number; status?: string }) {
    const knex = this.databaseService.getKnex();
    const { page, limit, status } = params;
    const offset = (page - 1) * limit;

    let query = knex('balance_adjustments')
      .select(
        'balance_adjustments.*',
        'users.email as user_email'
      )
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
      .select(
        'balance_adjustments.*',
        'users.email as user_email'
      )
      .leftJoin('users', 'balance_adjustments.user_id', 'users.id')
      .where('balance_adjustments.approval_status', 'pending')
      .orderBy('balance_adjustments.created_at', 'desc');

    return adjustments;
  }
}
