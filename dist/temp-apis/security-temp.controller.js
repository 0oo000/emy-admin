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
exports.SecurityTempController = void 0;
const common_1 = require("@nestjs/common");
let SecurityTempController = class SecurityTempController {
    getLoginLogs(page = 1, limit = 20) {
        return { logs: [], total: 0, page: Number(page), limit: Number(limit) };
    }
    getAuditLogs(page = 1, limit = 20) {
        return { logs: [], total: 0, page: Number(page), limit: Number(limit) };
    }
    getPasswordPolicy() {
        return {
            min_length: 8,
            require_uppercase: true,
            require_lowercase: true,
            require_numbers: true,
            require_special_chars: false,
            expiry_days: 90,
            history_count: 5
        };
    }
    getLoginSecurity() {
        return {
            max_attempts: 5,
            lockout_duration: 30,
            require_2fa: false,
            session_timeout: 3600,
            allow_concurrent_sessions: true
        };
    }
    updatePasswordPolicy(data) {
        return { success: true, message: '密码策略已更新' };
    }
    updateLoginSecurity(data) {
        return { success: true, message: '登录安全配置已更新' };
    }
    getSecurityEvents(page = 1, limit = 20) {
        return { events: [], total: 0, page: Number(page), limit: Number(limit) };
    }
    getRoles() {
        return {
            data: [
                { id: 1, name: 'admin', description: '管理员', permissions: [] },
                { id: 2, name: 'user', description: '普通用户', permissions: [] },
                { id: 3, name: 'agent', description: '代理', permissions: [] }
            ],
            total: 3
        };
    }
    getPermissions() {
        return { data: [], total: 0 };
    }
};
exports.SecurityTempController = SecurityTempController;
__decorate([
    (0, common_1.Get)('audit/login-logs'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SecurityTempController.prototype, "getLoginLogs", null);
__decorate([
    (0, common_1.Get)('audit/logs'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SecurityTempController.prototype, "getAuditLogs", null);
__decorate([
    (0, common_1.Get)('config/password_policy'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecurityTempController.prototype, "getPasswordPolicy", null);
__decorate([
    (0, common_1.Get)('config/login_security'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecurityTempController.prototype, "getLoginSecurity", null);
__decorate([
    (0, common_1.Put)('config/password_policy'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SecurityTempController.prototype, "updatePasswordPolicy", null);
__decorate([
    (0, common_1.Put)('config/login_security'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SecurityTempController.prototype, "updateLoginSecurity", null);
__decorate([
    (0, common_1.Get)('events'),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SecurityTempController.prototype, "getSecurityEvents", null);
__decorate([
    (0, common_1.Get)('roles'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecurityTempController.prototype, "getRoles", null);
__decorate([
    (0, common_1.Get)('permissions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SecurityTempController.prototype, "getPermissions", null);
exports.SecurityTempController = SecurityTempController = __decorate([
    (0, common_1.Controller)('api/security')
], SecurityTempController);
//# sourceMappingURL=security-temp.controller.js.map