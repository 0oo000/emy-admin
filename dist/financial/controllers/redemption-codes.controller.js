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
exports.RedemptionCodesController = void 0;
const common_1 = require("@nestjs/common");
const redemption_codes_service_1 = require("../services/redemption-codes.service");
const jwt_auth_guard_1 = require("../../auth/jwt-auth.guard");
const roles_guard_1 = require("../../auth/roles.guard");
const roles_decorator_1 = require("../../auth/roles.decorator");
let RedemptionCodesController = class RedemptionCodesController {
    constructor(redemptionCodesService) {
        this.redemptionCodesService = redemptionCodesService;
    }
    async createBatch(createDto, req) {
        createDto.created_by = req.user.id;
        return this.redemptionCodesService.createBatch(createDto);
    }
    async findAllBatches(query) {
        return this.redemptionCodesService.findAllBatches(query);
    }
    async findAllCodes(query) {
        return this.redemptionCodesService.findAllCodes(query);
    }
    async getStatistics() {
        return this.redemptionCodesService.getStatistics();
    }
    async findByCode(code) {
        return this.redemptionCodesService.findByCode(code);
    }
    async validateCode(body) {
        return this.redemptionCodesService.validateCode(body.code);
    }
    async useCode(useDto) {
        return this.redemptionCodesService.use(useDto);
    }
};
exports.RedemptionCodesController = RedemptionCodesController;
__decorate([
    (0, common_1.Post)('batches'),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], RedemptionCodesController.prototype, "createBatch", null);
__decorate([
    (0, common_1.Get)('batches'),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager', 'customer_service'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RedemptionCodesController.prototype, "findAllBatches", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager', 'customer_service'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RedemptionCodesController.prototype, "findAllCodes", null);
__decorate([
    (0, common_1.Get)('statistics'),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], RedemptionCodesController.prototype, "getStatistics", null);
__decorate([
    (0, common_1.Get)('code/:code'),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager', 'customer_service'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], RedemptionCodesController.prototype, "findByCode", null);
__decorate([
    (0, common_1.Post)('validate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RedemptionCodesController.prototype, "validateCode", null);
__decorate([
    (0, common_1.Post)('use'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RedemptionCodesController.prototype, "useCode", null);
exports.RedemptionCodesController = RedemptionCodesController = __decorate([
    (0, common_1.Controller)('financial/redemption-codes'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [redemption_codes_service_1.RedemptionCodesService])
], RedemptionCodesController);
//# sourceMappingURL=redemption-codes.controller.js.map