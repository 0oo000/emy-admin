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
exports.EmbyAccountsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const emby_accounts_service_1 = require("./emby-accounts.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const public_decorator_1 = require("../auth/public.decorator");
class CreateEmbyAccountDto {
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CreateEmbyAccountDto.prototype, "username", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CreateEmbyAccountDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CreateEmbyAccountDto.prototype, "password", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], CreateEmbyAccountDto.prototype, "plan_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], CreateEmbyAccountDto.prototype, "device_limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], CreateEmbyAccountDto.prototype, "expires_at", void 0);
class UpdateEmbyAccountDto {
}
class SuspendAccountDto {
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SuspendAccountDto.prototype, "reason", void 0);
class ExtendAccountDto {
}
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], ExtendAccountDto.prototype, "months", void 0);
let EmbyAccountsController = class EmbyAccountsController {
    constructor(embyAccountsService) {
        this.embyAccountsService = embyAccountsService;
    }
    async getStats() {
        try {
            const stats = await this.embyAccountsService.getStats();
            return {
                success: true,
                data: { stats },
                message: '统计信息获取成功'
            };
        }
        catch (error) {
            throw new common_1.HttpException({
                success: false,
                message: '获取统计信息失败',
                error: error instanceof Error ? error.message : "Unknown error"
            }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async testConnection() {
        const result = await this.embyAccountsService.testEmbyConnection();
        return {
            success: true,
            data: result,
        };
    }
    async findAll(query) {
        const result = await this.embyAccountsService.findAll(query);
        return {
            success: true,
            data: result,
        };
    }
    async findByUserId(userId) {
        const accounts = await this.embyAccountsService.findByUserId(userId);
        return {
            success: true,
            data: { accounts },
        };
    }
    async findOne(id) {
        const account = await this.embyAccountsService.findOne(id);
        return {
            success: true,
            data: { account },
        };
    }
    async create(createEmbyAccountDto) {
        const account = await this.embyAccountsService.create(createEmbyAccountDto);
        return {
            success: true,
            data: { account },
            message: 'Emby account created successfully',
        };
    }
    async update(id, updateEmbyAccountDto) {
        const account = await this.embyAccountsService.update(id, updateEmbyAccountDto);
        return {
            success: true,
            data: { account },
            message: 'Emby account updated successfully',
        };
    }
    async remove(id, req) {
        try {
            await this.embyAccountsService.remove(id);
            return {
                success: true,
                message: 'Emby账户删除成功',
            };
        }
        catch (error) {
            throw new common_1.HttpException({
                success: false,
                message: '删除账户失败',
                error: error instanceof Error ? error.message : "Unknown error"
            }, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async suspend(id, suspendDto, req) {
        try {
            const account = await this.embyAccountsService.suspend(id, suspendDto, req.user.id);
            return {
                success: true,
                data: { account },
                message: '账户暂停成功',
            };
        }
        catch (error) {
            throw new common_1.HttpException({
                success: false,
                message: '暂停账户失败',
                error: error instanceof Error ? error.message : "Unknown error"
            }, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async activate(id, req) {
        try {
            const account = await this.embyAccountsService.activate(id, req.user.id);
            return {
                success: true,
                data: { account },
                message: '账户激活成功',
            };
        }
        catch (error) {
            throw new common_1.HttpException({
                success: false,
                message: '激活账户失败',
                error: error instanceof Error ? error.message : "Unknown error"
            }, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async extend(id, extendDto, req) {
        try {
            const account = await this.embyAccountsService.extend(id, extendDto.months, req.user.id);
            return {
                success: true,
                data: { account },
                message: `账户已延长${extendDto.months}个月`,
            };
        }
        catch (error) {
            throw new common_1.HttpException({
                success: false,
                message: '延长账户失败',
                error: error instanceof Error ? error.message : "Unknown error"
            }, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async resetPassword(id, req) {
        try {
            const newPassword = await this.embyAccountsService.resetPassword(id, req.user.id);
            return {
                success: true,
                data: { newPassword },
                message: '密码重置成功',
            };
        }
        catch (error) {
            throw new common_1.HttpException({
                success: false,
                message: '重置密码失败',
                error: error instanceof Error ? error.message : "Unknown error"
            }, common_1.HttpStatus.BAD_REQUEST);
        }
    }
    async getUsage(id) {
        try {
            const usage = await this.embyAccountsService.getUsage(id);
            return {
                success: true,
                data: { usage },
                message: '使用情况获取成功',
            };
        }
        catch (error) {
            throw new common_1.HttpException({
                success: false,
                message: '获取使用情况失败',
                error: error instanceof Error ? error.message : "Unknown error"
            }, common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
    async batchCreate(batchCreateDto, req) {
        try {
            const accounts = await this.embyAccountsService.batchCreate(batchCreateDto.accounts, batchCreateDto.plan_id, req.user.id);
            return {
                success: true,
                data: { accounts, count: accounts.length },
                message: `成功创建${accounts.length}个账户`,
            };
        }
        catch (error) {
            throw new common_1.HttpException({
                success: false,
                message: '批量创建失败',
                error: error instanceof Error ? error.message : "Unknown error"
            }, common_1.HttpStatus.BAD_REQUEST);
        }
    }
};
exports.EmbyAccountsController = EmbyAccountsController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({ summary: '获取Emby账户统计信息' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '统计信息获取成功' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('test-connection'),
    (0, swagger_1.ApiOperation)({ summary: 'Test Emby server connection' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Connection test completed' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "testConnection", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all Emby accounts with pagination' }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'limit', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false, type: String }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Accounts retrieved successfully' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('user/:userId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get Emby accounts by user ID' }),
    (0, swagger_1.ApiParam)({ name: 'userId', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User accounts retrieved successfully' }),
    __param(0, (0, common_1.Param)('userId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "findByUserId", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get Emby account by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Account retrieved successfully' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create new Emby account' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Account created successfully' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update Emby account' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Account updated successfully' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: '删除Emby账户' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '账户删除成功' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "remove", null);
__decorate([
    (0, common_1.Post)(':id/suspend'),
    (0, swagger_1.ApiOperation)({ summary: '暂停Emby账户' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiBody)({ type: SuspendAccountDto }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '账户暂停成功' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, SuspendAccountDto, Object]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "suspend", null);
__decorate([
    (0, common_1.Post)(':id/activate'),
    (0, swagger_1.ApiOperation)({ summary: '激活Emby账户' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '账户激活成功' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "activate", null);
__decorate([
    (0, common_1.Post)(':id/extend'),
    (0, swagger_1.ApiOperation)({ summary: '延长Emby账户有效期' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiBody)({ type: ExtendAccountDto }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '账户延期成功' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, ExtendAccountDto, Object]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "extend", null);
__decorate([
    (0, common_1.Post)(':id/reset-password'),
    (0, swagger_1.ApiOperation)({ summary: '重置Emby账户密码' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '密码重置成功' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.Get)(':id/usage'),
    (0, swagger_1.ApiOperation)({ summary: '获取账户使用情况' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: Number }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '使用情况获取成功' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "getUsage", null);
__decorate([
    (0, common_1.Post)('batch-create'),
    (0, swagger_1.ApiOperation)({ summary: '批量创建Emby账户' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: '批量创建成功' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], EmbyAccountsController.prototype, "batchCreate", null);
exports.EmbyAccountsController = EmbyAccountsController = __decorate([
    (0, swagger_1.ApiTags)('Emby账户管理'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('emby-accounts'),
    __metadata("design:paramtypes", [emby_accounts_service_1.EmbyAccountsService])
], EmbyAccountsController);
//# sourceMappingURL=emby-accounts.controller.js.map