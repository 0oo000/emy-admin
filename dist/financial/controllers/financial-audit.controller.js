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
exports.FinancialAuditController = void 0;
const common_1 = require("@nestjs/common");
const financial_audit_service_1 = require("../services/financial-audit.service");
const jwt_auth_guard_1 = require("../../auth/jwt-auth.guard");
const roles_guard_1 = require("../../auth/roles.guard");
const roles_decorator_1 = require("../../auth/roles.decorator");
let FinancialAuditController = class FinancialAuditController {
    constructor(auditService) {
        this.auditService = auditService;
    }
    async findAll(query) {
        return this.auditService.findAll(query);
    }
    async getStatistics(startDate, endDate) {
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;
        return this.auditService.getStatistics(start, end);
    }
    async getHighRiskOperations(limit) {
        return this.auditService.getRecentHighRiskOperations(limit);
    }
    async getDailyOperationCounts(days) {
        return this.auditService.getDailyOperationCounts(days);
    }
    async searchLogs(searchTerm, limit) {
        return this.auditService.searchLogs(searchTerm, limit);
    }
    async findByEntity(entityType, entityId) {
        return this.auditService.findByEntity(entityType, entityId);
    }
    async getOperationTimeline(entityType, entityId) {
        return this.auditService.getOperationTimeline(entityType, entityId);
    }
    async findByUser(userId, limit) {
        return this.auditService.findByUser(userId, limit);
    }
    async findByOperator(operatorId, limit) {
        return this.auditService.findByOperator(operatorId, limit);
    }
    async getOperatorActivity(operatorId, days) {
        return this.auditService.getOperatorActivity(operatorId, days);
    }
    async exportLogs(query, res) {
        const logs = await this.auditService.exportLogs(query);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=financial_audit_logs.csv');
        const csvHeader = 'ID,操作类型,实体类型,实体ID,用户ID,操作员ID,操作时间,风险等级,IP地址\n';
        const csvRows = logs.map(log => [
            log.id,
            log.operation_display,
            log.entity_type,
            log.entity_id,
            log.user_id || '',
            log.operator_id,
            log.created_at.toISOString(),
            log.risk_level,
            log.ip_address || ''
        ].join(',')).join('\n');
        res.send(csvHeader + csvRows);
    }
};
exports.FinancialAuditController = FinancialAuditController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('statistics'),
    __param(0, (0, common_1.Query)('start_date')),
    __param(1, (0, common_1.Query)('end_date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "getStatistics", null);
__decorate([
    (0, common_1.Get)('high-risk'),
    __param(0, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "getHighRiskOperations", null);
__decorate([
    (0, common_1.Get)('daily-counts'),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "getDailyOperationCounts", null);
__decorate([
    (0, common_1.Get)('search'),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "searchLogs", null);
__decorate([
    (0, common_1.Get)('entity/:entityType/:entityId'),
    __param(0, (0, common_1.Param)('entityType')),
    __param(1, (0, common_1.Param)('entityId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "findByEntity", null);
__decorate([
    (0, common_1.Get)('entity/:entityType/:entityId/timeline'),
    __param(0, (0, common_1.Param)('entityType')),
    __param(1, (0, common_1.Param)('entityId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "getOperationTimeline", null);
__decorate([
    (0, common_1.Get)('user/:userId'),
    __param(0, (0, common_1.Param)('userId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "findByUser", null);
__decorate([
    (0, common_1.Get)('operator/:operatorId'),
    __param(0, (0, common_1.Param)('operatorId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "findByOperator", null);
__decorate([
    (0, common_1.Get)('operator/:operatorId/activity'),
    __param(0, (0, common_1.Param)('operatorId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "getOperatorActivity", null);
__decorate([
    (0, common_1.Get)('export'),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Response)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], FinancialAuditController.prototype, "exportLogs", null);
exports.FinancialAuditController = FinancialAuditController = __decorate([
    (0, common_1.Controller)('financial/audit'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin', 'financial_manager'),
    __metadata("design:paramtypes", [financial_audit_service_1.FinancialAuditService])
], FinancialAuditController);
//# sourceMappingURL=financial-audit.controller.js.map