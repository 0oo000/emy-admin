import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RedisService } from '../redis/redis.service';
import { ConfigService } from '@nestjs/config';
import { EmbyClustersKnexService } from '../emby-clusters/emby-clusters-knex.service';
import axios from 'axios';

@Injectable()
export class EmbyAccountsService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => EmbyClustersKnexService))
    private readonly clustersService: EmbyClustersKnexService,
  ) {}

  async getStats() {
    const cacheKey = 'emby_accounts_stats';
    
    // Try to get from cache first
    const cached = await this.redisService.getJson(cacheKey);
    if (cached) {
      return cached;
    }

    const knex = this.databaseService.getKnex();
    
    const [totalResult, statusCounts] = await Promise.all([
      knex('emby_accounts').count('* as count').first(),
      knex('emby_accounts')
        .select('status')
        .count('* as count')
        .groupBy('status'),
    ]);

    const stats: any = {
      total: parseInt(String(totalResult?.count || 0)),
      active: 0,
      suspended: 0,
      expired: 0,
      deleted: 0,
    };

    statusCounts.forEach((row: any) => {
      if (stats.hasOwnProperty(row.status)) {
        stats[row.status] = parseInt(row.count);
      }
    });

    // Cache for 5 minutes
    await this.redisService.setJson(cacheKey, stats, 300);

    return stats;
  }

  async findAll(query: any = {}) {
    const { page = 1, limit = 10, status, search } = query;
    const offset = (page - 1) * limit;

    const knex = this.databaseService.getKnex();
    let queryBuilder = knex('emby_accounts')
      .select([
        'emby_accounts.*',
        'users.email as owner_email',
        'plans.name as plan_name',
      ])
      .leftJoin('users', 'emby_accounts.owner_user_id', 'users.id')
      .leftJoin('plans', 'emby_accounts.plan_id', 'plans.id');

    if (status) {
      queryBuilder = queryBuilder.where('emby_accounts.status', status);
    }

    if (search) {
      queryBuilder = queryBuilder.where(function() {
        this.where('emby_accounts.username', 'like', `%${search}%`)
            .orWhere('emby_accounts.display_name', 'like', `%${search}%`)
            .orWhere('users.email', 'like', `%${search}%`);
      });
    }

    const [accounts, totalResult] = await Promise.all([
      queryBuilder
        .orderBy('emby_accounts.created_at', 'desc')
        .limit(limit)
        .offset(offset),
      knex('emby_accounts').count('* as count').first(),
    ]);

    const total = parseInt(String(totalResult?.count || 0));
    const totalPages = Math.ceil(total / limit);

    return {
      accounts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  async findOne(id: number) {
    const knex = this.databaseService.getKnex();
    
    const account = await knex('emby_accounts')
      .select([
        'emby_accounts.*',
        'users.email as owner_email',
        'plans.name as plan_name',
        'plans.price as plan_price',
      ])
      .leftJoin('users', 'emby_accounts.owner_user_id', 'users.id')
      .leftJoin('plans', 'emby_accounts.plan_id', 'plans.id')
      .where('emby_accounts.id', id)
      .first();

    if (!account) {
      throw new NotFoundException(`Emby account with ID ${id} not found`);
    }

    return account;
  }

  async findByUserId(userId: number) {
    const knex = this.databaseService.getKnex();
    
    return knex('emby_accounts')
      .select([
        'emby_accounts.*',
        'plans.name as plan_name',
      ])
      .leftJoin('plans', 'emby_accounts.plan_id', 'plans.id')
      .where('emby_accounts.owner_user_id', userId)
      .orderBy('emby_accounts.created_at', 'desc');
  }

  async create(createDto: any) {
    const knex = this.databaseService.getKnex();

    // Validate required fields
    if (!createDto.username || !createDto.display_name || !createDto.owner_user_id || !createDto.plan_id) {
      throw new BadRequestException('Missing required fields');
    }

    // Check if username already exists
    const existingAccount = await knex('emby_accounts')
      .where('username', createDto.username)
      .first();

    if (existingAccount) {
      throw new BadRequestException('Username already exists');
    }

    // 🔥 负载均衡：自动选择最佳集群
    let selectedClusterId = createDto.cluster_id;
    if (!selectedClusterId) {
      try {
        const bestCluster = await this.clustersService.getActiveCluster();
        selectedClusterId = bestCluster.id;
        console.log(`✅ Load balancing: Selected cluster ${bestCluster.name} (ID: ${bestCluster.id})`);
      } catch (error) {
        console.warn('⚠️ Failed to get active cluster, using default cluster 1');
        selectedClusterId = 1;
      }
    }

    // 生成随机密码
    const password = createDto.password || this.generateRandomPassword();

    const [accountId] = await knex('emby_accounts').insert({
      username: createDto.username,
      display_name: createDto.display_name,
      owner_user_id: createDto.owner_user_id,
      plan_id: createDto.plan_id,
      status: createDto.status || 'active',
      expires_at: createDto.expires_at || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
      cluster_id: selectedClusterId,
      notes: createDto.notes || null,
      created_at: new Date(),
      updated_at: new Date(),
    });

    // 🔥 用户同步：同步到所有在线集群
    try {
      const syncResult = await this.clustersService.syncUserToAllClusters({
        username: createDto.username,
        password: password,
        display_name: createDto.display_name
      }, accountId);

      console.log(`✅ User sync completed: ${syncResult.success.length} success, ${syncResult.failed.length} failed`);

      // 如果有失败的同步，记录到账户备注中
      if (syncResult.failed.length > 0) {
        const failedClusters = syncResult.failed.map((f: any) => f.cluster_name).join(', ');
        await knex('emby_accounts')
          .where({ id: accountId })
          .update({
            notes: `${createDto.notes || ''}\n[同步失败的集群: ${failedClusters}]`.trim()
          });
      }
    } catch (error) {
      console.error('❌ Failed to sync user to clusters:', error);
      // 不阻断账户创建，只记录错误
    }

    // Clear cache
    await this.redisService.del('emby_accounts_stats');

    return this.findOne(accountId);
  }

  /**
   * 生成随机密码
   */
  private generateRandomPassword(): string {
    return Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8).toUpperCase();
  }

  async update(id: number, updateDto: any) {
    const knex = this.databaseService.getKnex();

    const account = await this.findOne(id);

    const updateData = {
      ...updateDto,
      updated_at: new Date(),
    };

    await knex('emby_accounts')
      .where('id', id)
      .update(updateData);

    // 🔥 如果更新了用户信息，同步到所有集群
    if (updateDto.display_name || updateDto.status) {
      try {
        // 假设我们有emby_user_id字段，如果没有则跳过
        if (account.emby_user_id) {
          await this.clustersService.updateUserOnAllClusters(
            account.emby_user_id,
            {
              Name: updateDto.display_name || account.display_name,
              IsDisabled: updateDto.status === 'suspended'
            },
            id
          );
          console.log(`✅ User ${account.username} updated on all clusters`);
        }
      } catch (error) {
        console.error('❌ Failed to sync user update to clusters:', error);
      }
    }

    // Clear cache
    await this.redisService.del('emby_accounts_stats');

    return this.findOne(id);
  }

  async remove(id: number) {
    const knex = this.databaseService.getKnex();
    
    const account = await this.findOne(id);
    
    await knex('emby_accounts')
      .where('id', id)
      .update({
        status: 'deleted',
        updated_at: new Date(),
      });

    // Clear cache
    await this.redisService.del('emby_accounts_stats');

    return { message: 'Account marked as deleted' };
  }

  async testEmbyConnection() {
    const embyUrl = this.configService.get('EMBY_SERVER_URL');
    const embyApiKey = this.configService.get('EMBY_API_KEY');

    if (!embyUrl || !embyApiKey) {
      return {
        status: 'error',
        message: 'Emby server configuration missing',
      };
    }

    try {
      const response = await axios.get(`${embyUrl}/System/Info`, {
        headers: {
          'X-Emby-Token': embyApiKey,
        },
        timeout: 5000,
      });

      return {
        status: 'success',
        message: 'Emby server connection successful',
        serverInfo: {
          name: response.data.ServerName,
          version: response.data.Version,
          id: response.data.Id,
        },
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Failed to connect to Emby server',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async suspend(id: number, suspendDto: any, userId: number) {
    const knex = this.databaseService.getKnex();

    const account = await this.findOne(id);

    if (account.status === 'suspended') {
      throw new BadRequestException('Account is already suspended');
    }

    await knex('emby_accounts')
      .where('id', id)
      .update({
        status: 'suspended',
        suspend_reason: suspendDto.reason || 'Manual suspension',
        suspended_at: new Date(),
        updated_at: new Date(),
        updated_by: userId
      });

    // Clear cache
    await this.redisService.del('emby_accounts_stats');

    return await this.findOne(id);
  }

  async activate(id: number, userId: number) {
    const knex = this.databaseService.getKnex();

    const account = await this.findOne(id);

    if (account.status === 'active') {
      throw new BadRequestException('Account is already active');
    }

    await knex('emby_accounts')
      .where('id', id)
      .update({
        status: 'active',
        suspend_reason: null,
        suspended_at: null,
        updated_at: new Date(),
        updated_by: userId
      });

    // Clear cache
    await this.redisService.del('emby_accounts_stats');

    return await this.findOne(id);
  }

  async extend(id: number, months: number, userId: number) {
    const knex = this.databaseService.getKnex();

    const account = await this.findOne(id);

    const currentExpiry = new Date(account.expires_at);
    const newExpiry = new Date(currentExpiry);
    newExpiry.setMonth(newExpiry.getMonth() + months);

    await knex('emby_accounts')
      .where('id', id)
      .update({
        expires_at: newExpiry,
        updated_at: new Date(),
        updated_by: userId
      });

    // Clear cache
    await this.redisService.del('emby_accounts_stats');

    return await this.findOne(id);
  }

  async resetPassword(id: number, userId: number) {
    const knex = this.databaseService.getKnex();

    const account = await this.findOne(id);

    // Generate new random password
    const newPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

    await knex('emby_accounts')
      .where('id', id)
      .update({
        password: newPassword,
        updated_at: new Date(),
        updated_by: userId
      });

    return newPassword;
  }

  async getUsage(id: number) {
    const account = await this.findOne(id);

    // Mock usage data - in real implementation, this would query Emby server
    return {
      accountId: id,
      username: account.username,
      lastLogin: account.last_login_at,
      totalWatchTime: Math.floor(Math.random() * 1000) + ' hours',
      devicesUsed: Math.floor(Math.random() * 5) + 1,
      currentDevices: Math.floor(Math.random() * 3),
      bandwidthUsed: Math.floor(Math.random() * 100) + ' GB',
      status: account.status
    };
  }

  async batchCreate(accounts: any[], planId: number, userId: number) {
    const knex = this.databaseService.getKnex();

    // Get plan details
    const plan = await knex('plans').where('id', planId).first();
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    const createdAccounts = [];

    for (const accountData of accounts) {
      try {
        const expiresAt = new Date();
        expiresAt.setMonth(expiresAt.getMonth() + plan.duration_months);

        const [accountId] = await knex('emby_accounts').insert({
          username: accountData.username,
          email: accountData.email,
          password: accountData.password || Math.random().toString(36).slice(-8),
          plan_id: planId,
          device_limit: plan.device_limit,
          expires_at: expiresAt,
          status: 'active',
          created_by: userId,
          created_at: new Date(),
          updated_at: new Date()
        });

        const newAccount = await knex('emby_accounts').where('id', accountId).first();
        createdAccounts.push(newAccount);
      } catch (error) {
        console.error(`Failed to create account ${accountData.username}:`, error);
      }
    }

    // Clear cache
    await this.redisService.del('emby_accounts_stats');

    return createdAccounts;
  }
}
