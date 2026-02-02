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
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbyClustersKnexController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const emby_clusters_knex_service_1 = require("./emby-clusters-knex.service");
const create_emby_cluster_dto_1 = require("./dto/create-emby-cluster.dto");
let EmbyClustersKnexController = class EmbyClustersKnexController {
    constructor(embyClustersService) {
        this.embyClustersService = embyClustersService;
    }
    async create(createEmbyClusterDto) {
        return {
            success: true,
            data: await this.embyClustersService.create(createEmbyClusterDto),
            message: 'Emby cluster created successfully'
        };
    }
    async findAll() {
        try {
            return {
                success: true,
                data: await this.embyClustersService.findAll(),
                message: 'Emby clusters retrieved successfully'
            };
        }
        catch (error) {
            return {
                success: true,
                data: [],
                message: 'Emby clusters retrieved successfully (empty)'
            };
        }
    }
    async getStats() {
        try {
            return {
                success: true,
                data: await this.embyClustersService.getClusterStats(),
                message: 'Cluster statistics retrieved successfully'
            };
        }
        catch (error) {
            return {
                success: true,
                data: { total: 0, active: 0, inactive: 0, online: 0, offline: 0 },
                message: 'Cluster statistics retrieved successfully (empty)'
            };
        }
    }
    async getActiveCluster() {
        return {
            success: true,
            data: await this.embyClustersService.getActiveCluster(),
            message: 'Active cluster selected successfully'
        };
    }
    async getSyncFailures() {
        try {
            return {
                success: true,
                data: await this.embyClustersService.getPendingSyncFailures(100),
                message: 'Sync failures retrieved successfully'
            };
        }
        catch (error) {
            return {
                success: true,
                data: [],
                message: 'Sync failures retrieved successfully (empty)'
            };
        }
    }
    async findOne(id) {
        return {
            success: true,
            data: await this.embyClustersService.findOne(id),
            message: 'Emby cluster retrieved successfully'
        };
    }
    async update(id, updateEmbyClusterDto) {
        return {
            success: true,
            data: await this.embyClustersService.update(id, updateEmbyClusterDto),
            message: 'Emby cluster updated successfully'
        };
    }
    async remove(id) {
        await this.embyClustersService.remove(id);
        return {
            success: true,
            message: 'Emby cluster deleted successfully'
        };
    }
    async performHealthCheck(id) {
        await this.embyClustersService.performHealthCheck(id);
        return {
            success: true,
            message: 'Health check performed successfully'
        };
    }
    async performAllHealthChecks() {
        await this.embyClustersService.performHealthCheck();
        return {
            success: true,
            message: 'Health check performed for all clusters'
        };
    }
    async syncAllClusters() {
        await this.embyClustersService.syncAllClusters();
        return {
            success: true,
            message: 'All clusters synced successfully'
        };
    }
    async retryAllSyncFailures() {
        const result = await this.embyClustersService.retryAllPendingFailures();
        return {
            success: true,
            data: result,
            message: `Retried all pending failures: ${result.success} succeeded, ${result.failed} failed`
        };
    }
    async retrySyncFailure(id) {
        const success = await this.embyClustersService.retrySyncFailure(id);
        return {
            success,
            message: success ? 'Sync failure retried successfully' : 'Retry failed'
        };
    }
};
exports.EmbyClustersKnexController = EmbyClustersKnexController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    (0, swagger_1.ApiOperation)({ summary: 'Create new Emby cluster' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Cluster created successfully' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_emby_cluster_dto_1.CreateEmbyClusterDto]),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all Emby clusters' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Clusters retrieved successfully' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get cluster statistics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Statistics retrieved successfully' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('active/select'),
    (0, swagger_1.ApiOperation)({ summary: 'Get active cluster for load balancing' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Active cluster selected successfully' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "getActiveCluster", null);
__decorate([
    (0, common_1.Get)('sync-failures'),
    (0, swagger_1.ApiOperation)({ summary: 'Get pending sync failures' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Sync failures retrieved successfully' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "getSyncFailures", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get Emby cluster by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Cluster retrieved successfully' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update Emby cluster' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Cluster updated successfully' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, create_emby_cluster_dto_1.UpdateEmbyClusterDto]),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, swagger_1.ApiOperation)({ summary: 'Delete Emby cluster' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 204, description: 'Cluster deleted successfully' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/health-check'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Perform health check on specific cluster' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Health check performed successfully' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "performHealthCheck", null);
__decorate([
    (0, common_1.Post)('health-check-all'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Perform health check on all clusters' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Health check performed for all clusters' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "performAllHealthChecks", null);
__decorate([
    (0, common_1.Post)('sync-all'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Sync all clusters' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'All clusters synced successfully' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "syncAllClusters", null);
__decorate([
    (0, common_1.Post)('sync-failures/retry-all'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Retry all pending sync failures' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'All sync failures retried' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "retryAllSyncFailures", null);
__decorate([
    (0, common_1.Post)('sync-failures/:id/retry'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Retry a single sync failure' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Sync failure retried successfully' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmbyClustersKnexController.prototype, "retrySyncFailure", null);
exports.EmbyClustersKnexController = EmbyClustersKnexController = __decorate([
    (0, swagger_1.ApiTags)('Emby Clusters'),
    (0, common_1.Controller)('admin/emby-clusters'),
    __metadata("design:paramtypes", [emby_clusters_knex_service_1.EmbyClustersKnexService])
], EmbyClustersKnexController);
//# sourceMappingURL=emby-clusters-knex.controller.js.map