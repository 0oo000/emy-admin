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
var EmbyClustersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbyClustersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const emby_clusters_entity_1 = require("./emby-clusters.entity");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
let EmbyClustersService = EmbyClustersService_1 = class EmbyClustersService {
    constructor(embyClustersRepository, httpService) {
        this.embyClustersRepository = embyClustersRepository;
        this.httpService = httpService;
        this.logger = new common_1.Logger(EmbyClustersService_1.name);
    }
    async create(createEmbyClusterDto) {
        await this.validateEmbyConnection(createEmbyClusterDto.url, createEmbyClusterDto.api_key);
        const cluster = this.embyClustersRepository.create(createEmbyClusterDto);
        const savedCluster = await this.embyClustersRepository.save(cluster);
        await this.performHealthCheck(savedCluster.id);
        return savedCluster;
    }
    async findAll() {
        return this.embyClustersRepository.find({
            order: { priority: 'DESC', created_at: 'ASC' }
        });
    }
    async findOne(id) {
        const cluster = await this.embyClustersRepository.findOne({
            where: { id },
            relations: ['emby_accounts']
        });
        if (!cluster) {
            throw new common_1.NotFoundException(`Emby cluster with ID ${id} not found`);
        }
        return cluster;
    }
    async update(id, updateEmbyClusterDto) {
        const cluster = await this.findOne(id);
        if (updateEmbyClusterDto.url || updateEmbyClusterDto.api_key) {
            const url = updateEmbyClusterDto.url || cluster.url;
            const apiKey = updateEmbyClusterDto.api_key || cluster.api_key;
            await this.validateEmbyConnection(url, apiKey);
        }
        Object.assign(cluster, updateEmbyClusterDto);
        const updatedCluster = await this.embyClustersRepository.save(cluster);
        await this.performHealthCheck(id);
        return updatedCluster;
    }
    async remove(id) {
        const cluster = await this.findOne(id);
        if (cluster.emby_accounts && cluster.emby_accounts.length > 0) {
            throw new common_1.BadRequestException('Cannot delete cluster with existing Emby accounts');
        }
        await this.embyClustersRepository.remove(cluster);
    }
    async getActiveCluster() {
        const clusters = await this.embyClustersRepository.find({
            where: { status: 'active', is_online: true },
            order: { priority: 'DESC', current_users: 'ASC' }
        });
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
            : await this.findAll();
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
                    server_info: response.data,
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
        await this.embyClustersRepository.update(clusterId, {
            ...healthData,
            last_health_check: new Date()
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
        const clusters = await this.embyClustersRepository.find({
            where: { auto_sync: true, status: 'active' }
        });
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
            await this.embyClustersRepository.update(cluster.id, {
                current_users: userCount
            });
        }
        catch (error) {
            this.logger.error(`Failed to sync users for cluster ${cluster.id}: ${error.message}`);
        }
    }
    async getClusterStats() {
        const clusters = await this.findAll();
        const totalClusters = clusters.length;
        const activeClusters = clusters.filter(c => c.status === 'active' && c.is_online).length;
        const totalUsers = clusters.reduce((sum, c) => sum + c.current_users, 0);
        const totalStreams = clusters.reduce((sum, c) => sum + c.active_streams, 0);
        return {
            totalClusters,
            activeClusters,
            totalUsers,
            totalStreams,
            clusters: clusters.map(cluster => ({
                id: cluster.id,
                name: cluster.name,
                status: cluster.status,
                is_online: cluster.is_online,
                current_users: cluster.current_users,
                max_users: cluster.max_users,
                cpu_usage: cluster.cpu_usage,
                memory_usage: cluster.memory_usage,
                active_streams: cluster.active_streams,
                response_time: cluster.response_time,
                region: cluster.region
            }))
        };
    }
    async createEmbyUser(clusterId, userData) {
        const cluster = await this.findOne(clusterId);
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${cluster.url}/Users/New`, userData, {
                headers: {
                    'X-Emby-Token': cluster.api_key,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            }));
            return response.data;
        }
        catch (error) {
            this.logger.error(`Failed to create user on cluster ${clusterId}: ${error.message}`);
            throw new common_1.BadRequestException(`Failed to create user on Emby server: ${error.message}`);
        }
    }
    async updateEmbyUser(clusterId, userId, userData) {
        const cluster = await this.findOne(clusterId);
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${cluster.url}/Users/${userId}`, userData, {
                headers: {
                    'X-Emby-Token': cluster.api_key,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            }));
            return response.data;
        }
        catch (error) {
            this.logger.error(`Failed to update user on cluster ${clusterId}: ${error.message}`);
            throw new common_1.BadRequestException(`Failed to update user on Emby server: ${error.message}`);
        }
    }
    async deleteEmbyUser(clusterId, userId) {
        const cluster = await this.findOne(clusterId);
        try {
            await (0, rxjs_1.firstValueFrom)(this.httpService.delete(`${cluster.url}/Users/${userId}`, {
                headers: { 'X-Emby-Token': cluster.api_key },
                timeout: 10000
            }));
        }
        catch (error) {
            this.logger.error(`Failed to delete user on cluster ${clusterId}: ${error.message}`);
            throw new common_1.BadRequestException(`Failed to delete user on Emby server: ${error.message}`);
        }
    }
    async syncUserToAllClusters(userData, excludeClusterId) {
        const whereCondition = {
            status: 'active',
            auto_sync: true
        };
        if (excludeClusterId) {
            whereCondition.id = (0, typeorm_2.Not)(excludeClusterId);
        }
        const clusters = await this.embyClustersRepository.find({
            where: whereCondition
        });
        const syncPromises = clusters.map(async (cluster) => {
            try {
                await this.createEmbyUser(cluster.id, userData);
                this.logger.log(`Successfully synced user to cluster ${cluster.id}`);
            }
            catch (error) {
                this.logger.error(`Failed to sync user to cluster ${cluster.id}: ${error.message}`);
            }
        });
        await Promise.allSettled(syncPromises);
    }
};
exports.EmbyClustersService = EmbyClustersService;
exports.EmbyClustersService = EmbyClustersService = EmbyClustersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(emby_clusters_entity_1.EmbyCluster)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        axios_1.HttpService])
], EmbyClustersService);
//# sourceMappingURL=emby-clusters.service.js.map