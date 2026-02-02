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
exports.EmbyClustersController = void 0;
const common_1 = require("@nestjs/common");
const emby_clusters_service_1 = require("./emby-clusters.service");
const create_emby_cluster_dto_1 = require("./dto/create-emby-cluster.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
let EmbyClustersController = class EmbyClustersController {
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
        return {
            success: true,
            data: await this.embyClustersService.findAll(),
            message: 'Emby clusters retrieved successfully'
        };
    }
    async getStats() {
        return {
            success: true,
            data: await this.embyClustersService.getClusterStats(),
            message: 'Cluster statistics retrieved successfully'
        };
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
    async getActiveCluster() {
        return {
            success: true,
            data: await this.embyClustersService.getActiveCluster(),
            message: 'Active cluster selected successfully'
        };
    }
};
exports.EmbyClustersController = EmbyClustersController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_emby_cluster_dto_1.CreateEmbyClusterDto]),
    __metadata("design:returntype", Promise)
], EmbyClustersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmbyClustersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, create_emby_cluster_dto_1.UpdateEmbyClusterDto]),
    __metadata("design:returntype", Promise)
], EmbyClustersController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmbyClustersController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/health-check'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmbyClustersController.prototype, "performHealthCheck", null);
__decorate([
    (0, common_1.Post)('health-check-all'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersController.prototype, "performAllHealthChecks", null);
__decorate([
    (0, common_1.Post)('sync-all'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersController.prototype, "syncAllClusters", null);
__decorate([
    (0, common_1.Get)('active/select'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersController.prototype, "getActiveCluster", null);
exports.EmbyClustersController = EmbyClustersController = __decorate([
    (0, common_1.Controller)('admin/emby-clusters'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __metadata("design:paramtypes", [emby_clusters_service_1.EmbyClustersService])
], EmbyClustersController);
//# sourceMappingURL=emby-clusters.controller.js.map