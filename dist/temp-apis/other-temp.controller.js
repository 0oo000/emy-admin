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
exports.SecurityTotpController = exports.ReportsController = exports.AutomationController = exports.AgentsController = exports.StatisticsController = exports.MailConfigController = exports.NotificationsController = exports.AlertsController = exports.ViolationsController = exports.ImportTasksController = exports.EmbyClustersController = void 0;
const common_1 = require("@nestjs/common");
let EmbyClustersController = class EmbyClustersController {
    getClusters() {
        return { clusters: [], total: 0 };
    }
};
exports.EmbyClustersController = EmbyClustersController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], EmbyClustersController.prototype, "getClusters", null);
exports.EmbyClustersController = EmbyClustersController = __decorate([
    (0, common_1.Controller)('api/emby-clusters')
], EmbyClustersController);
let ImportTasksController = class ImportTasksController {
    getTasks(page = 1, limit = 20) {
        return { data: [], total: 0, page: Number(page), limit: Number(limit) };
    }
};
exports.ImportTasksController = ImportTasksController;
__decorate([
    (0, common_1.Get)('tasks'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ImportTasksController.prototype, "getTasks", null);
exports.ImportTasksController = ImportTasksController = __decorate([
    (0, common_1.Controller)('api/import')
], ImportTasksController);
let ViolationsController = class ViolationsController {
    getViolations(page = 1, limit = 20) {
        return { data: [], total: 0, page: Number(page), limit: Number(limit) };
    }
};
exports.ViolationsController = ViolationsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ViolationsController.prototype, "getViolations", null);
exports.ViolationsController = ViolationsController = __decorate([
    (0, common_1.Controller)('api/violations')
], ViolationsController);
let AlertsController = class AlertsController {
    getAlerts(page = 1, limit = 20) {
        return { data: [], total: 0, page: Number(page), limit: Number(limit) };
    }
};
exports.AlertsController = AlertsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AlertsController.prototype, "getAlerts", null);
exports.AlertsController = AlertsController = __decorate([
    (0, common_1.Controller)('api/alerts')
], AlertsController);
let NotificationsController = class NotificationsController {
    getNotifications(page = 1, limit = 20) {
        return { data: [], total: 0, page: Number(page), limit: Number(limit) };
    }
};
exports.NotificationsController = NotificationsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], NotificationsController.prototype, "getNotifications", null);
exports.NotificationsController = NotificationsController = __decorate([
    (0, common_1.Controller)('api/notifications')
], NotificationsController);
let MailConfigController = class MailConfigController {
    getConfig() {
        return {
            host: '',
            port: 587,
            secure: false,
            user: '',
            from: ''
        };
    }
};
exports.MailConfigController = MailConfigController;
__decorate([
    (0, common_1.Get)('config'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MailConfigController.prototype, "getConfig", null);
exports.MailConfigController = MailConfigController = __decorate([
    (0, common_1.Controller)('api/mail')
], MailConfigController);
let StatisticsController = class StatisticsController {
    getOverview() {
        return {
            totalUsers: 0,
            activeUsers: 0,
            totalOrders: 0,
            totalRevenue: 0
        };
    }
};
exports.StatisticsController = StatisticsController;
__decorate([
    (0, common_1.Get)('overview'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StatisticsController.prototype, "getOverview", null);
exports.StatisticsController = StatisticsController = __decorate([
    (0, common_1.Controller)('api/statistics')
], StatisticsController);
let AgentsController = class AgentsController {
    getAgents() {
        return { agents: [], total: 0 };
    }
    getStats() {
        return {
            totalAgents: 0,
            totalCommission: 0,
            pendingWithdrawals: 0,
            todayRegistrations: 0
        };
    }
    getLevels() {
        return { levels: [], total: 0 };
    }
    getCommissions(page = 1, limit = 20) {
        return { commissions: [], total: 0, page: Number(page), limit: Number(limit) };
    }
    getWithdrawals(page = 1, limit = 20) {
        return { withdrawals: [], total: 0, page: Number(page), limit: Number(limit) };
    }
};
exports.AgentsController = AgentsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AgentsController.prototype, "getAgents", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AgentsController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('levels'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AgentsController.prototype, "getLevels", null);
__decorate([
    (0, common_1.Get)('commissions'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AgentsController.prototype, "getCommissions", null);
__decorate([
    (0, common_1.Get)('withdrawals'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AgentsController.prototype, "getWithdrawals", null);
exports.AgentsController = AgentsController = __decorate([
    (0, common_1.Controller)('api/agents')
], AgentsController);
let AutomationController = class AutomationController {
    getOverview() {
        return {
            totalJobs: 0,
            activeJobs: 0,
            totalTemplates: 0,
            queueSize: 0
        };
    }
    getJobs() {
        return { jobs: [], total: 0 };
    }
    createJob(data) {
        return { success: true, message: '任务已创建' };
    }
    getTemplates() {
        return { templates: [], total: 0 };
    }
    getQueue(page = 1, limit = 20) {
        return { notifications: [], total: 0, page: Number(page), limit: Number(limit) };
    }
    getEmailConfigs() {
        return { configs: [], total: 0 };
    }
    getStats() {
        return {
            totalJobs: 0,
            successRate: 0,
            avgExecutionTime: 0
        };
    }
};
exports.AutomationController = AutomationController;
__decorate([
    (0, common_1.Get)('overview'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AutomationController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)('jobs'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AutomationController.prototype, "getJobs", null);
__decorate([
    (0, common_1.Post)('jobs'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AutomationController.prototype, "createJob", null);
__decorate([
    (0, common_1.Get)('templates'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AutomationController.prototype, "getTemplates", null);
__decorate([
    (0, common_1.Get)('queue'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AutomationController.prototype, "getQueue", null);
__decorate([
    (0, common_1.Get)('email-configs'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AutomationController.prototype, "getEmailConfigs", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AutomationController.prototype, "getStats", null);
exports.AutomationController = AutomationController = __decorate([
    (0, common_1.Controller)('api/automation')
], AutomationController);
let ReportsController = class ReportsController {
    getUserGrowth() {
        return { data: [], total: 0 };
    }
    getRevenue() {
        return { data: [], total: 0 };
    }
    getServerPerformance() {
        return { data: [], total: 0 };
    }
    getAgentCommission() {
        return { data: [], total: 0 };
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)('user-growth'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getUserGrowth", null);
__decorate([
    (0, common_1.Get)('revenue'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getRevenue", null);
__decorate([
    (0, common_1.Get)('server-performance'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getServerPerformance", null);
__decorate([
    (0, common_1.Get)('agent-commission'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ReportsController.prototype, "getAgentCommission", null);
exports.ReportsController = ReportsController = __decorate([
    (0, common_1.Controller)('api/reports')
], ReportsController);
let SecurityTotpController = class SecurityTotpController {
    getTotpUsers() {
        return { users: [], total: 0 };
    }
    getTotpStatistics() {
        return {
            totalUsers: 0,
            enabledUsers: 0,
            disabledUsers: 0
        };
    }
};
exports.SecurityTotpController = SecurityTotpController;
__decorate([
    (0, common_1.Get)('users'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecurityTotpController.prototype, "getTotpUsers", null);
__decorate([
    (0, common_1.Get)('statistics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecurityTotpController.prototype, "getTotpStatistics", null);
exports.SecurityTotpController = SecurityTotpController = __decorate([
    (0, common_1.Controller)('api/security/totp')
], SecurityTotpController);
//# sourceMappingURL=other-temp.controller.js.map