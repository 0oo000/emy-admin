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
exports.BalanceAdjustmentsController = void 0;
const common_1 = require("@nestjs/common");
const balance_adjustments_service_1 = require("../services/balance-adjustments.service");
const jwt_auth_guard_1 = require("../../auth/jwt-auth.guard");
const roles_guard_1 = require("../../auth/roles.guard");
const roles_decorator_1 = require("../../auth/roles.decorator");
let BalanceAdjustmentsController = class BalanceAdjustmentsController {
    constructor(balanceAdjustmentsService) {
        this.balanceAdjustmentsService = balanceAdjustmentsService;
    }
    async create(createDto, req) {
        createDto.operator_id = req.user.id;
        return this.balanceAdjustmentsService.create(createDto);
    }
    async findAll(query) {
        return this.balanceAdjustmentsService.findAll(query);
    }
    async getPendingApprovals() {
        return this.balanceAdjustmentsService.getPendingApprovals();
    }
    async getStatistics() {
        return this.balanceAdjustmentsService.getStatistics();
    }
    async getUserHistory(userId, limit) {
        return this.balanceAdjustmentsService.getUserAdjustmentHistory(userId, limit);
    }
    async findOne(id) {
        return this.balanceAdjustmentsService.findOne(id);
    }
    async validateAdjustment(createDto) {
        return this.balanceAdjustmentsService.validateAdjustment(createDto);
    }
    async approve(id, approveDto, req) {
        approveDto.approved_by = req.user.id;
        return this.balanceAdjustmentsService.approve(id, approveDto);
    }
};
exports.BalanceAdjustmentsController = BalanceAdjustmentsController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BalanceAdjustmentsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager', 'customer_service'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BalanceAdjustmentsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('pending'),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BalanceAdjustmentsController.prototype, "getPendingApprovals", null);
__decorate([
    (0, common_1.Get)('statistics'),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BalanceAdjustmentsController.prototype, "getStatistics", null);
__decorate([
    (0, common_1.Get)('user/:userId/history'),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager', 'customer_service'),
    __param(0, (0, common_1.Param)('userId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], BalanceAdjustmentsController.prototype, "getUserHistory", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager', 'customer_service'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], BalanceAdjustmentsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)('validate'),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BalanceAdjustmentsController.prototype, "validateAdjustment", null);
__decorate([
    (0, common_1.Put)(':id/approve'),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object, Object]),
    __metadata("design:returntype", Promise)
], BalanceAdjustmentsController.prototype, "approve", null);
exports.BalanceAdjustmentsController = BalanceAdjustmentsController = __decorate([
    (0, common_1.Controller)('financial/balance-adjustments'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [balance_adjustments_service_1.BalanceAdjustmentsService])
], BalanceAdjustmentsController);
//# sourceMappingURL=balance-adjustments.controller.js.map