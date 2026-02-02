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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbyAccountsService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const redis_service_1 = require("../redis/redis.service");
const config_1 = require("@nestjs/config");
const emby_clusters_knex_service_1 = require("../emby-clusters/emby-clusters-knex.service");
const axios_1 = __importDefault(require("axios"));
let EmbyAccountsService = class EmbyAccountsService {
    constructor(databaseService, redisService, configService, clustersService) {
        this.databaseService = databaseService;
        this.redisService = redisService;
        this.configService = configService;
        this.clustersService = clustersService;
    }
    async getStats() {
        const cacheKey = 'emby_accounts_stats';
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
        const stats = {
            total: parseInt(String(totalResult?.count || 0)),
            active: 0,
            suspended: 0,
            expired: 0,
            deleted: 0,
        };
        statusCounts.forEach((row) => {
            if (stats.hasOwnProperty(row.status)) {
                stats[row.status] = parseInt(row.count);
            }
        });
        await this.redisService.setJson(cacheKey, stats, 300);
        return stats;
    }
    async findAll(query = {}) {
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
            queryBuilder = queryBuilder.where(function () {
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
    async findOne(id) {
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
            throw new common_1.NotFoundException(`Emby account with ID ${id} not found`);
        }
        return account;
    }
    async findByUserId(userId) {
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
    async create(createDto) {
        const knex = this.databaseService.getKnex();
        if (!createDto.username || !createDto.display_name || !createDto.owner_user_id || !createDto.plan_id) {
            throw new common_1.BadRequestException('Missing required fields');
        }
        const existingAccount = await knex('emby_accounts')
            .where('username', createDto.username)
            .first();
        if (existingAccount) {
            throw new common_1.BadRequestException('Username already exists');
        }
        let selectedClusterId = createDto.cluster_id;
        if (!selectedClusterId) {
            try {
                const bestCluster = await this.clustersService.getActiveCluster();
                selectedClusterId = bestCluster.id;
                console.log(`✅ Load balancing: Selected cluster ${bestCluster.name} (ID: ${bestCluster.id})`);
            }
            catch (error) {
                console.warn('⚠️ Failed to get active cluster, using default cluster 1');
                selectedClusterId = 1;
            }
        }
        const password = createDto.password || this.generateRandomPassword();
        const [accountId] = await knex('emby_accounts').insert({
            username: createDto.username,
            display_name: createDto.display_name,
            owner_user_id: createDto.owner_user_id,
            plan_id: createDto.plan_id,
            status: createDto.status || 'active',
            expires_at: createDto.expires_at || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            cluster_id: selectedClusterId,
            notes: createDto.notes || null,
            created_at: new Date(),
            updated_at: new Date(),
        });
        try {
            const syncResult = await this.clustersService.syncUserToAllClusters({
                username: createDto.username,
                password: password,
                display_name: createDto.display_name
            }, accountId);
            console.log(`✅ User sync completed: ${syncResult.success.length} success, ${syncResult.failed.length} failed`);
            if (syncResult.failed.length > 0) {
                const failedClusters = syncResult.failed.map((f) => f.cluster_name).join(', ');
                await knex('emby_accounts')
                    .where({ id: accountId })
                    .update({
                    notes: `${createDto.notes || ''}\n[同步失败的集群: ${failedClusters}]`.trim()
                });
            }
        }
        catch (error) {
            console.error('❌ Failed to sync user to clusters:', error);
        }
        await this.redisService.del('emby_accounts_stats');
        return this.findOne(accountId);
    }
    generateRandomPassword() {
        return Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8).toUpperCase();
    }
    async update(id, updateDto) {
        const knex = this.databaseService.getKnex();
        const account = await this.findOne(id);
        const updateData = {
            ...updateDto,
            updated_at: new Date(),
        };
        await knex('emby_accounts')
            .where('id', id)
            .update(updateData);
        if (updateDto.display_name || updateDto.status) {
            try {
                if (account.emby_user_id) {
                    await this.clustersService.updateUserOnAllClusters(account.emby_user_id, {
                        Name: updateDto.display_name || account.display_name,
                        IsDisabled: updateDto.status === 'suspended'
                    }, id);
                    console.log(`✅ User ${account.username} updated on all clusters`);
                }
            }
            catch (error) {
                console.error('❌ Failed to sync user update to clusters:', error);
            }
        }
        await this.redisService.del('emby_accounts_stats');
        return this.findOne(id);
    }
    async remove(id) {
        const knex = this.databaseService.getKnex();
        const account = await this.findOne(id);
        await knex('emby_accounts')
            .where('id', id)
            .update({
            status: 'deleted',
            updated_at: new Date(),
        });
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
            const response = await axios_1.default.get(`${embyUrl}/System/Info`, {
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
        }
        catch (error) {
            return {
                status: 'error',
                message: 'Failed to connect to Emby server',
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }
    async suspend(id, suspendDto, userId) {
        const knex = this.databaseService.getKnex();
        const account = await this.findOne(id);
        if (account.status === 'suspended') {
            throw new common_1.BadRequestException('Account is already suspended');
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
        await this.redisService.del('emby_accounts_stats');
        return await this.findOne(id);
    }
    async activate(id, userId) {
        const knex = this.databaseService.getKnex();
        const account = await this.findOne(id);
        if (account.status === 'active') {
            throw new common_1.BadRequestException('Account is already active');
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
        await this.redisService.del('emby_accounts_stats');
        return await this.findOne(id);
    }
    async extend(id, months, userId) {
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
        await this.redisService.del('emby_accounts_stats');
        return await this.findOne(id);
    }
    async resetPassword(id, userId) {
        const knex = this.databaseService.getKnex();
        const account = await this.findOne(id);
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
    async getUsage(id) {
        const account = await this.findOne(id);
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
    async batchCreate(accounts, planId, userId) {
        const knex = this.databaseService.getKnex();
        const plan = await knex('plans').where('id', planId).first();
        if (!plan) {
            throw new common_1.NotFoundException('Plan not found');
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
            }
            catch (error) {
                console.error(`Failed to create account ${accountData.username}:`, error);
            }
        }
        await this.redisService.del('emby_accounts_stats');
        return createdAccounts;
    }
};
exports.EmbyAccountsService = EmbyAccountsService;
exports.EmbyAccountsService = EmbyAccountsService = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, common_1.Inject)((0, common_1.forwardRef)(() => emby_clusters_knex_service_1.EmbyClustersKnexService))),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        redis_service_1.RedisService,
        config_1.ConfigService,
        emby_clusters_knex_service_1.EmbyClustersKnexService])
], EmbyAccountsService);
//# sourceMappingURL=emby-accounts.service.js.map