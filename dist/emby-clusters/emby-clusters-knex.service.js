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
var EmbyClustersKnexService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbyClustersKnexService = void 0;
const common_1 = require("@nestjs/common");
const knex_1 = require("knex");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
let EmbyClustersKnexService = EmbyClustersKnexService_1 = class EmbyClustersKnexService {
    constructor(knex, httpService) {
        this.knex = knex;
        this.httpService = httpService;
        this.logger = new common_1.Logger(EmbyClustersKnexService_1.name);
    }
    async create(createEmbyClusterDto) {
        await this.validateEmbyConnection(createEmbyClusterDto.url, createEmbyClusterDto.api_key);
        const [id] = await this.knex('emby_clusters').insert({
            name: createEmbyClusterDto.name,
            url: createEmbyClusterDto.url,
            api_key: createEmbyClusterDto.api_key,
            status: createEmbyClusterDto.status || 'active',
            priority: createEmbyClusterDto.priority || 0,
            notes: createEmbyClusterDto.notes || '',
            max_users: createEmbyClusterDto.max_users || 100,
            current_users: 0,
            cpu_usage: 0,
            memory_usage: 0,
            bandwidth_usage: 0,
            active_streams: 0,
            load_balance_strategy: createEmbyClusterDto.load_balance_strategy || 'round_robin',
            auto_sync: createEmbyClusterDto.auto_sync !== false,
            region: createEmbyClusterDto.region || '',
            is_online: true,
            response_time: 0,
            created_at: this.knex.fn.now(),
            updated_at: this.knex.fn.now()
        });
        await this.performHealthCheck(id);
        return this.findOne(id);
    }
    async findAll() {
        return this.knex('emby_clusters')
            .select('*')
            .orderBy('priority', 'desc')
            .orderBy('created_at', 'asc');
    }
    async findOne(id) {
        const cluster = await this.knex('emby_clusters')
            .where({ id })
            .first();
        if (!cluster) {
            throw new common_1.NotFoundException(`Emby cluster with ID ${id} not found`);
        }
        const accountCount = await this.knex('emby_accounts')
            .where({ cluster_id: id })
            .count('* as count')
            .first();
        cluster.account_count = accountCount?.count || 0;
        return cluster;
    }
    async update(id, updateEmbyClusterDto) {
        const cluster = await this.findOne(id);
        if (updateEmbyClusterDto.url || updateEmbyClusterDto.api_key) {
            const url = updateEmbyClusterDto.url || cluster.url;
            const apiKey = updateEmbyClusterDto.api_key || cluster.api_key;
            await this.validateEmbyConnection(url, apiKey);
        }
        const updateData = {
            ...updateEmbyClusterDto,
            updated_at: this.knex.fn.now()
        };
        await this.knex('emby_clusters')
            .where({ id })
            .update(updateData);
        await this.performHealthCheck(id);
        return this.findOne(id);
    }
    async remove(id) {
        const cluster = await this.findOne(id);
        if (cluster.account_count > 0) {
            throw new common_1.BadRequestException('Cannot delete cluster with existing Emby accounts');
        }
        await this.knex('emby_clusters')
            .where({ id })
            .delete();
    }
    async getActiveCluster() {
        const clusters = await this.knex('emby_clusters')
            .where({ status: 'active', is_online: true })
            .orderBy('priority', 'desc')
            .orderBy('current_users', 'asc');
        if (clusters.length === 0) {
            throw new common_1.NotFoundException('No active Emby clusters available');
        }
        return this.selectClusterByStrategy(clusters);
    }
    selectClusterByStrategy(clusters) {
        if (clusters.length === 1) {
            return clusters[0];
        }
        const strategy = clusters[0].load_balance_strategy || 'round_robin';
        switch (strategy) {
            case 'least_users':
                return clusters.reduce((prev, current) => prev.current_users <= current.current_users ? prev : current);
            case 'least_load':
                return clusters.reduce((prev, current) => {
                    const prevLoad = prev.cpu_usage + prev.memory_usage;
                    const currentLoad = current.cpu_usage + current.memory_usage;
                    return prevLoad <= currentLoad ? prev : current;
                });
            case 'priority':
                return clusters[0];
            case 'round_robin':
            default:
                const now = Date.now();
                const index = Math.floor(now / 1000) % clusters.length;
                return clusters[index];
        }
    }
    async performHealthCheck(clusterId) {
        const clusters = clusterId
            ? [await this.findOne(clusterId)]
            : await this.knex('emby_clusters').where({ status: 'active' }).select('*');
        for (const cluster of clusters) {
            try {
                const startTime = Date.now();
                const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${cluster.url}/System/Info`, {
                    headers: { 'X-Emby-Token': cluster.api_key },
                    timeout: 10000
                }));
                const responseTime = Date.now() - startTime;
                const healthData = {
                    is_online: true,
                    response_time: responseTime,
                    server_info: JSON.stringify(response.data),
                    version: response.data?.Version
                };
                try {
                    const statsResponse = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${cluster.url}/System/ActivityLog/Entries`, {
                        headers: { 'X-Emby-Token': cluster.api_key },
                        timeout: 5000
                    }));
                    healthData.current_users = response.data?.ActiveConnections || 0;
                }
                catch (error) {
                    this.logger.warn(`Failed to get stats for cluster ${cluster.id}: ${error.message}`);
                }
                await this.updateClusterHealth(cluster.id, healthData);
            }
            catch (error) {
                this.logger.error(`Health check failed for cluster ${cluster.id}: ${error.message}`);
                await this.updateClusterHealth(cluster.id, {
                    is_online: false,
                    response_time: 0
                });
            }
        }
    }
    async updateClusterHealth(clusterId, healthData) {
        await this.knex('emby_clusters')
            .where({ id: clusterId })
            .update({
            ...healthData,
            last_health_check: this.knex.fn.now(),
            updated_at: this.knex.fn.now()
        });
    }
    async validateEmbyConnection(url, apiKey) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${url}/System/Info`, {
                headers: { 'X-Emby-Token': apiKey },
                timeout: 10000
            }));
            if (!response.data || !response.data.Id) {
                throw new Error('Invalid Emby server response');
            }
        }
        catch (error) {
            throw new common_1.BadRequestException(`Failed to connect to Emby server: ${error.message}`);
        }
    }
    async syncAllClusters() {
        const clusters = await this.knex('emby_clusters')
            .where({ auto_sync: true, status: 'active' });
        for (const cluster of clusters) {
            try {
                await this.syncClusterUsers(cluster);
            }
            catch (error) {
                this.logger.error(`Failed to sync cluster ${cluster.id}: ${error.message}`);
            }
        }
    }
    async syncClusterUsers(cluster) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${cluster.url}/Users`, {
                headers: { 'X-Emby-Token': cluster.api_key },
                timeout: 10000
            }));
            const userCount = response.data?.length || 0;
            await this.knex('emby_clusters')
                .where({ id: cluster.id })
                .update({
                current_users: userCount,
                updated_at: this.knex.fn.now()
            });
        }
        catch (error) {
            this.logger.error(`Failed to sync users for cluster ${cluster.id}: ${error.message}`);
        }
    }
    async getClusterStats() {
        const clusters = await this.findAll();
        const totalClusters = clusters.length;
        const activeClusters = clusters.filter((c) => c.status === 'active' && c.is_online).length;
        const totalUsers = clusters.reduce((sum, c) => sum + (c.current_users || 0), 0);
        const totalStreams = clusters.reduce((sum, c) => sum + (c.active_streams || 0), 0);
        return {
            totalClusters,
            activeClusters,
            totalUsers,
            totalStreams,
            clusters: clusters.map((cluster) => ({
                id: cluster.id,
                name: cluster.name,
                status: cluster.status,
                is_online: cluster.is_online,
                current_users: cluster.current_users,
                max_users: cluster.max_users,
                cpu_usage: cluster.cpu_usage,
                memory_usage: cluster.memory_usage,
                response_time: cluster.response_time
            }))
        };
    }
    async createEmbyUserOnCluster(clusterId, userData) {
        const cluster = await this.findOne(clusterId);
        if (!cluster.is_online) {
            throw new common_1.BadRequestException(`Cluster ${cluster.name} is offline`);
        }
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${cluster.url}/Users/New`, {
                Name: userData.username,
                Password: userData.password || this.generateRandomPassword()
            }, {
                headers: {
                    'X-Emby-Token': cluster.api_key,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            }));
            this.logger.log(`User ${userData.username} created on cluster ${cluster.name}`);
            return response.data;
        }
        catch (error) {
            this.logger.error(`Failed to create user on cluster ${clusterId}: ${error.message}`);
            throw error;
        }
    }
    async syncUserToAllClusters(userData, embyAccountId) {
        const clusters = await this.knex('emby_clusters')
            .where({ status: 'active', auto_sync: true })
            .select('*');
        const results = {
            success: [],
            failed: [],
            total: clusters.length
        };
        for (const cluster of clusters) {
            try {
                if (!cluster.is_online) {
                    await this.recordSyncFailure({
                        cluster_id: cluster.id,
                        operation_type: 'create_user',
                        emby_account_id: embyAccountId,
                        user_data: userData,
                        error_message: 'Cluster is offline'
                    });
                    results.failed.push({
                        cluster_id: cluster.id,
                        cluster_name: cluster.name,
                        error: 'Cluster is offline'
                    });
                    continue;
                }
                const embyUser = await this.createEmbyUserOnCluster(cluster.id, userData);
                results.success.push({
                    cluster_id: cluster.id,
                    cluster_name: cluster.name,
                    emby_user_id: embyUser.Id
                });
            }
            catch (error) {
                await this.recordSyncFailure({
                    cluster_id: cluster.id,
                    operation_type: 'create_user',
                    emby_account_id: embyAccountId,
                    user_data: userData,
                    error_message: error.message
                });
                results.failed.push({
                    cluster_id: cluster.id,
                    cluster_name: cluster.name,
                    error: error.message
                });
            }
        }
        this.logger.log(`User sync completed: ${results.success.length} success, ${results.failed.length} failed`);
        return results;
    }
    async updateUserOnAllClusters(embyUserId, userData, embyAccountId) {
        const clusters = await this.knex('emby_clusters')
            .where({ status: 'active', auto_sync: true, is_online: true })
            .select('*');
        const results = {
            success: [],
            failed: [],
            total: clusters.length
        };
        for (const cluster of clusters) {
            try {
                const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${cluster.url}/Users/${embyUserId}`, userData, {
                    headers: {
                        'X-Emby-Token': cluster.api_key,
                        'Content-Type': 'application/json'
                    },
                    timeout: 10000
                }));
                results.success.push({
                    cluster_id: cluster.id,
                    cluster_name: cluster.name
                });
            }
            catch (error) {
                await this.recordSyncFailure({
                    cluster_id: cluster.id,
                    operation_type: 'update_user',
                    emby_account_id: embyAccountId,
                    user_data: { emby_user_id: embyUserId, ...userData },
                    error_message: error.message
                });
                results.failed.push({
                    cluster_id: cluster.id,
                    cluster_name: cluster.name,
                    error: error.message
                });
            }
        }
        return results;
    }
    async recordSyncFailure(failureDto) {
        try {
            const tableExists = await this.knex.schema.hasTable('sync_failures');
            if (!tableExists) {
                await this.createSyncFailuresTable();
            }
            await this.knex('sync_failures').insert({
                cluster_id: failureDto.cluster_id,
                operation_type: failureDto.operation_type,
                emby_account_id: failureDto.emby_account_id,
                user_data: JSON.stringify(failureDto.user_data),
                error_message: failureDto.error_message,
                retry_count: 0,
                status: 'pending',
                created_at: this.knex.fn.now(),
                updated_at: this.knex.fn.now()
            });
            this.logger.warn(`Sync failure recorded for cluster ${failureDto.cluster_id}: ${failureDto.operation_type}`);
        }
        catch (error) {
            this.logger.error(`Failed to record sync failure: ${error.message}`);
        }
    }
    async createSyncFailuresTable() {
        try {
            await this.knex.schema.createTable('sync_failures', (table) => {
                table.increments('id').primary();
                table.integer('cluster_id').unsigned().notNullable();
                table.enum('operation_type', ['create_user', 'update_user', 'delete_user', 'update_policy', 'reset_password']).notNullable();
                table.integer('emby_account_id').unsigned().nullable();
                table.json('user_data').notNullable();
                table.text('error_message').nullable();
                table.integer('retry_count').unsigned().notNullable().defaultTo(0);
                table.enum('status', ['pending', 'retrying', 'failed', 'completed']).notNullable().defaultTo('pending');
                table.timestamp('last_retry_at').nullable();
                table.timestamp('created_at').defaultTo(this.knex.fn.now());
                table.timestamp('updated_at').defaultTo(this.knex.fn.now());
                table.index('cluster_id');
                table.index('status');
                table.index('operation_type');
                table.index('emby_account_id');
            });
            this.logger.log('sync_failures table created successfully');
        }
        catch (error) {
            this.logger.error(`Failed to create sync_failures table: ${error.message}`);
        }
    }
    async getPendingSyncFailures(limit = 100) {
        const tableExists = await this.knex.schema.hasTable('sync_failures');
        if (!tableExists) {
            return [];
        }
        const knex = this.knex;
        const failures = await this.knex('sync_failures')
            .where('status', 'pending')
            .orWhere(function () {
            this.where('status', 'retrying')
                .where('retry_count', '<', 5)
                .where('last_retry_at', '<', knex.raw('DATE_SUB(NOW(), INTERVAL 5 MINUTE)'));
        })
            .limit(limit)
            .select('*');
        return failures.map((f) => ({
            ...f,
            user_data: typeof f.user_data === 'string' ? JSON.parse(f.user_data) : f.user_data
        }));
    }
    async retrySyncFailure(failureId) {
        const failure = await this.knex('sync_failures')
            .where({ id: failureId })
            .first();
        if (!failure) {
            return false;
        }
        const cluster = await this.knex('emby_clusters')
            .where({ id: failure.cluster_id })
            .first();
        if (!cluster || !cluster.is_online) {
            this.logger.warn(`Cluster ${failure.cluster_id} is still offline, skipping retry`);
            return false;
        }
        try {
            const userData = typeof failure.user_data === 'string'
                ? JSON.parse(failure.user_data)
                : failure.user_data;
            switch (failure.operation_type) {
                case 'create_user':
                    await this.createEmbyUserOnCluster(cluster.id, userData);
                    break;
                case 'update_user':
                    await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${cluster.url}/Users/${userData.emby_user_id}`, userData, {
                        headers: { 'X-Emby-Token': cluster.api_key },
                        timeout: 10000
                    }));
                    break;
            }
            await this.knex('sync_failures')
                .where({ id: failureId })
                .update({
                status: 'completed',
                updated_at: this.knex.fn.now()
            });
            this.logger.log(`Sync failure ${failureId} retried successfully`);
            return true;
        }
        catch (error) {
            await this.knex('sync_failures')
                .where({ id: failureId })
                .update({
                retry_count: this.knex.raw('retry_count + 1'),
                status: failure.retry_count >= 4 ? 'failed' : 'retrying',
                last_retry_at: this.knex.fn.now(),
                error_message: error.message,
                updated_at: this.knex.fn.now()
            });
            this.logger.error(`Failed to retry sync failure ${failureId}: ${error.message}`);
            return false;
        }
    }
    async retryAllPendingFailures() {
        const failures = await this.getPendingSyncFailures(50);
        const results = {
            success: 0,
            failed: 0,
            skipped: 0,
            total: failures.length
        };
        for (const failure of failures) {
            const success = await this.retrySyncFailure(failure.id);
            if (success) {
                results.success++;
            }
            else {
                results.failed++;
            }
        }
        this.logger.log(`Retry completed: ${results.success} success, ${results.failed} failed, total: ${results.total}`);
        return results;
    }
    generateRandomPassword() {
        return Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8).toUpperCase();
    }
    async cleanupOldSyncFailures(daysToKeep = 30) {
        const tableExists = await this.knex.schema.hasTable('sync_failures');
        if (!tableExists) {
            return 0;
        }
        const deleted = await this.knex('sync_failures')
            .where('status', 'completed')
            .where('created_at', '<', this.knex.raw(`DATE_SUB(NOW(), INTERVAL ${daysToKeep} DAY)`))
            .delete();
        this.logger.log(`Cleaned up ${deleted} old sync failure records`);
        return deleted;
    }
};
exports.EmbyClustersKnexService = EmbyClustersKnexService;
exports.EmbyClustersKnexService = EmbyClustersKnexService = EmbyClustersKnexService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('DATABASE_CONNECTION')),
    __metadata("design:paramtypes", [Function, axios_1.HttpService])
], EmbyClustersKnexService);
//# sourceMappingURL=emby-clusters-knex.service.js.map