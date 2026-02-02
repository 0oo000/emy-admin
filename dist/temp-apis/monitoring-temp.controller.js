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
exports.MonitoringTempController = void 0;
const common_1 = require("@nestjs/common");
let MonitoringTempController = class MonitoringTempController {
    getOverview() {
        return {
            audit: { total: 0, pending: 0, completed: 0, failed: 0 },
            violations: { total: 0, today: 0, resolved: 0, pending: 0 },
            imports: { total: 0, success: 0, failed: 0, pending: 0 },
            alerts: { total: 0, critical: 0, warning: 0, info: 0 },
            metrics: { cpu: 0, memory: 0, disk: 0, network: 0 }
        };
    }
    getAudits(page = 1, limit = 20) {
        return { data: [], total: 0, page: Number(page), limit: Number(limit) };
    }
    getViolations(page = 1, limit = 20) {
        return { data: [], total: 0, page: Number(page), limit: Number(limit) };
    }
    getImportJobs(page = 1, limit = 20) {
        return { data: [], total: 0, page: Number(page), limit: Number(limit) };
    }
    getAlerts(page = 1, limit = 20) {
        return { data: [], total: 0, page: Number(page), limit: Number(limit) };
    }
    getEmbyServers() {
        return { data: [], total: 0 };
    }
    getMetrics(page = 1, limit = 20) {
        return { data: [], total: 0, page: Number(page), limit: Number(limit) };
    }
    getStatistics() {
        return { data: {} };
    }
    getEmbyImports(page = 1, limit = 20) {
        return { jobs: [], total: 0, page: Number(page), limit: Number(limit) };
    }
};
exports.MonitoringTempController = MonitoringTempController;
__decorate([
    (0, common_1.Get)('overview'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MonitoringTempController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)('audits'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], MonitoringTempController.prototype, "getAudits", null);
__decorate([
    (0, common_1.Get)('violations'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], MonitoringTempController.prototype, "getViolations", null);
__decorate([
    (0, common_1.Get)('import-jobs'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], MonitoringTempController.prototype, "getImportJobs", null);
__decorate([
    (0, common_1.Get)('alerts'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], MonitoringTempController.prototype, "getAlerts", null);
__decorate([
    (0, common_1.Get)('emby-servers'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MonitoringTempController.prototype, "getEmbyServers", null);
__decorate([
    (0, common_1.Get)('metrics'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], MonitoringTempController.prototype, "getMetrics", null);
__decorate([
    (0, common_1.Get)('statistics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MonitoringTempController.prototype, "getStatistics", null);
__decorate([
    (0, common_1.Get)('emby-imports'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], MonitoringTempController.prototype, "getEmbyImports", null);
exports.MonitoringTempController = MonitoringTempController = __decorate([
    (0, common_1.Controller)('api/monitoring')
], MonitoringTempController);
//# sourceMappingURL=monitoring-temp.controller.js.map