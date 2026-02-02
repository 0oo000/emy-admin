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
exports.AdvertisementsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const advertisements_service_1 = require("./advertisements.service");
const ad_targeting_service_1 = require("./ad-targeting.service");
const ad_analytics_service_1 = require("./ad-analytics.service");
const advertisement_dto_1 = require("./dto/advertisement.dto");
let AdvertisementsController = class AdvertisementsController {
    constructor(advertisementsService, adTargetingService, adAnalyticsService) {
        this.advertisementsService = advertisementsService;
        this.adTargetingService = adTargetingService;
        this.adAnalyticsService = adAnalyticsService;
    }
    async createAdvertisement(createAdDto, req) {
        try {
            const result = await this.advertisementsService.create(createAdDto, req.user.id);
            return {
                success: true,
                message: '广告创建成功',
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async getAdvertisements(filterDto) {
        try {
            const result = await this.advertisementsService.findAll(filterDto);
            return {
                success: true,
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async getAdvertisement(id) {
        try {
            const result = await this.advertisementsService.findOne(id);
            return {
                success: true,
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async updateAdvertisement(id, updateAdDto) {
        try {
            const result = await this.advertisementsService.update(id, updateAdDto);
            return {
                success: true,
                message: '广告更新成功',
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async deleteAdvertisement(id) {
        try {
            const result = await this.advertisementsService.delete(id);
            return {
                success: true,
                message: '广告删除成功',
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async bulkAction(bulkActionDto) {
        try {
            const result = await this.advertisementsService.bulkAction(bulkActionDto);
            return {
                success: true,
                message: '批量操作完成',
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async getAdStatistics(id) {
        try {
            const result = await this.adAnalyticsService.getAdStatistics(id);
            return {
                success: true,
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async getOverallStatistics(statisticsDto) {
        try {
            const result = await this.adAnalyticsService.getOverallStatistics(statisticsDto);
            return {
                success: true,
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async getTargetingRecommendations(id) {
        try {
            const result = await this.adTargetingService.getTargetingRecommendations(id);
            return {
                success: true,
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async optimizeTargeting(id) {
        try {
            const result = await this.adTargetingService.optimizeTargeting(id);
            return {
                success: true,
                message: '定位优化完成',
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async generateReport(reportOptions) {
        try {
            const result = await this.adAnalyticsService.generateReport(reportOptions);
            return {
                success: true,
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async getRealtimeMetrics() {
        try {
            const result = await this.adAnalyticsService.getRealtimeMetrics();
            return {
                success: true,
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async getAdsForPlacement(placementDto) {
        try {
            const result = await this.advertisementsService.getAdsForPlacement(placementDto);
            return {
                success: true,
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message,
                data: []
            };
        }
    }
    async recordImpression(impressionDto) {
        try {
            const result = await this.advertisementsService.recordImpression(impressionDto);
            return result;
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async recordClick(clickDto) {
        try {
            const result = await this.advertisementsService.recordClick(clickDto);
            return result;
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async getUserAdvertisements(req, filterDto) {
        try {
            const userFilterDto = { ...filterDto, created_by: req.user.id };
            const result = await this.advertisementsService.findAll(userFilterDto);
            return {
                success: true,
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    async createUserAdvertisement(createAdDto, req) {
        try {
            const userCreateDto = { ...createAdDto, status: 'draft' };
            const result = await this.advertisementsService.create(userCreateDto, req.user.id);
            return {
                success: true,
                message: '广告提交成功，等待审核',
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
};
exports.AdvertisementsController = AdvertisementsController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Post)('admin/advertisements'),
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [advertisement_dto_1.CreateAdvertisementDto, Object]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "createAdvertisement", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Get)('admin/advertisements'),
    __param(0, (0, common_1.Query)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [advertisement_dto_1.AdFilterDto]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "getAdvertisements", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Get)('admin/advertisements/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "getAdvertisement", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Put)('admin/advertisements/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, advertisement_dto_1.UpdateAdvertisementDto]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "updateAdvertisement", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Delete)('admin/advertisements/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "deleteAdvertisement", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Post)('admin/advertisements/bulk-action'),
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [advertisement_dto_1.BulkAdActionDto]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "bulkAction", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Get)('admin/advertisements/:id/statistics'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "getAdStatistics", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Get)('admin/advertisements/statistics/overview'),
    __param(0, (0, common_1.Query)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [advertisement_dto_1.AdStatisticsDto]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "getOverallStatistics", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Get)('admin/advertisements/:id/targeting/recommendations'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "getTargetingRecommendations", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Post)('admin/advertisements/:id/targeting/optimize'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "optimizeTargeting", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Post)('admin/advertisements/report/generate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "generateReport", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.Get)('admin/advertisements/metrics/realtime'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "getRealtimeMetrics", null);
__decorate([
    (0, common_1.Get)('advertisements/placement'),
    __param(0, (0, common_1.Query)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [advertisement_dto_1.AdPlacementDto]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "getAdsForPlacement", null);
__decorate([
    (0, common_1.Post)('advertisements/impression'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [advertisement_dto_1.AdImpressionDto]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "recordImpression", null);
__decorate([
    (0, common_1.Post)('advertisements/click'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [advertisement_dto_1.AdClickDto]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "recordClick", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('user/advertisements'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)(common_1.ValidationPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, advertisement_dto_1.AdFilterDto]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "getUserAdvertisements", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('user/advertisements'),
    __param(0, (0, common_1.Body)(common_1.ValidationPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [advertisement_dto_1.CreateAdvertisementDto, Object]),
    __metadata("design:returntype", Promise)
], AdvertisementsController.prototype, "createUserAdvertisement", null);
exports.AdvertisementsController = AdvertisementsController = __decorate([
    (0, common_1.Controller)('api/v1'),
    __metadata("design:paramtypes", [advertisements_service_1.AdvertisementsService,
        ad_targeting_service_1.AdTargetingService,
        ad_analytics_service_1.AdAnalyticsService])
], AdvertisementsController);
//# sourceMappingURL=advertisements.controller.js.map