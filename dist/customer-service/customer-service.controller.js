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
exports.CustomerServiceWebhookController = exports.AdminCustomerServiceController = exports.CustomerServiceController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const customer_service_service_1 = require("./customer-service.service");
let CustomerServiceController = class CustomerServiceController {
    constructor(customerServiceService) {
        this.customerServiceService = customerServiceService;
    }
    async getActiveServices() {
        const services = await this.customerServiceService.getActiveCustomerServices();
        return {
            success: true,
            data: services,
            message: 'Customer services retrieved successfully'
        };
    }
    async sendMessage(messageData) {
        const result = await this.customerServiceService.sendMessageToTelegram(messageData);
        return {
            success: true,
            data: result,
            message: '消息已发送，客服将尽快回复'
        };
    }
    async getSessionHistory(sessionId) {
        const history = await this.customerServiceService.getSessionHistory(sessionId);
        return {
            success: true,
            data: history,
            message: 'Session history retrieved successfully'
        };
    }
    async getStatistics(days) {
        const stats = await this.customerServiceService.getStatistics(days || 7);
        return {
            success: true,
            data: stats,
            message: 'Statistics retrieved successfully'
        };
    }
};
exports.CustomerServiceController = CustomerServiceController;
__decorate([
    (0, common_1.Get)('active'),
    (0, swagger_1.ApiOperation)({ summary: '获取启用的客服配置' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '成功获取客服配置' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CustomerServiceController.prototype, "getActiveServices", null);
__decorate([
    (0, common_1.Post)('message'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: '发送客服消息' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '消息发送成功' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CustomerServiceController.prototype, "sendMessage", null);
__decorate([
    (0, common_1.Get)('session/:sessionId'),
    (0, swagger_1.ApiOperation)({ summary: '获取会话历史' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '成功获取会话历史' }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CustomerServiceController.prototype, "getSessionHistory", null);
__decorate([
    (0, common_1.Get)('statistics'),
    (0, swagger_1.ApiOperation)({ summary: '获取客服统计' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '成功获取统计数据' }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], CustomerServiceController.prototype, "getStatistics", null);
exports.CustomerServiceController = CustomerServiceController = __decorate([
    (0, swagger_1.ApiTags)('Customer Service'),
    (0, common_1.Controller)('customer-service'),
    __metadata("design:paramtypes", [customer_service_service_1.CustomerServiceService])
], CustomerServiceController);
let AdminCustomerServiceController = class AdminCustomerServiceController {
    constructor(customerServiceService) {
        this.customerServiceService = customerServiceService;
    }
    async getAllServices() {
        const services = await this.customerServiceService.getAllCustomerServices();
        return {
            success: true,
            data: services,
            message: 'All customer services retrieved successfully'
        };
    }
    async upsertService(configData) {
        const result = await this.customerServiceService.upsertCustomerServiceConfig(configData);
        return {
            success: true,
            data: result,
            message: 'Customer service config saved successfully'
        };
    }
    async updateService(id, updateData) {
        const result = await this.customerServiceService.updateCustomerService(id, updateData);
        return {
            success: true,
            data: result,
            message: 'Customer service updated successfully'
        };
    }
    async deleteService(id) {
        await this.customerServiceService.deleteCustomerService(id);
        return {
            success: true,
            message: 'Customer service deleted successfully'
        };
    }
};
exports.AdminCustomerServiceController = AdminCustomerServiceController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: '获取所有客服配置' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '成功获取所有配置' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminCustomerServiceController.prototype, "getAllServices", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: '创建或更新客服配置' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '配置保存成功' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminCustomerServiceController.prototype, "upsertService", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: '更新客服配置' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '配置更新成功' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminCustomerServiceController.prototype, "updateService", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: '删除客服配置' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: '配置删除成功' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminCustomerServiceController.prototype, "deleteService", null);
exports.AdminCustomerServiceController = AdminCustomerServiceController = __decorate([
    (0, swagger_1.ApiTags)('Admin - Customer Service'),
    (0, common_1.Controller)('admin/customer-service'),
    __metadata("design:paramtypes", [customer_service_service_1.CustomerServiceService])
], AdminCustomerServiceController);
let CustomerServiceWebhookController = class CustomerServiceWebhookController {
    constructor(customerServiceService) {
        this.customerServiceService = customerServiceService;
    }
    async handleWebhook(update) {
        try {
            if (update.callback_query) {
                await this.customerServiceService.handleTelegramCallback(update.callback_query);
            }
            return { ok: true };
        }
        catch (error) {
            console.error('Customer service webhook error:', error);
            return { ok: false };
        }
    }
};
exports.CustomerServiceWebhookController = CustomerServiceWebhookController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CustomerServiceWebhookController.prototype, "handleWebhook", null);
exports.CustomerServiceWebhookController = CustomerServiceWebhookController = __decorate([
    (0, common_1.Controller)('customer-service/telegram/webhook'),
    __metadata("design:paramtypes", [customer_service_service_1.CustomerServiceService])
], CustomerServiceWebhookController);
//# sourceMappingURL=customer-service.controller.js.map