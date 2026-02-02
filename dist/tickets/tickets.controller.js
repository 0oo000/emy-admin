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
exports.TelegramWebhookController = exports.AdminTicketsController = exports.TicketsController = void 0;
const common_1 = require("@nestjs/common");
const tickets_service_1 = require("./tickets.service");
const telegram_service_1 = require("./telegram.service");
const notification_service_1 = require("./notification.service");
const ticket_dto_1 = require("./dto/ticket.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
let TicketsController = class TicketsController {
    constructor(ticketsService, telegramService, notificationService) {
        this.ticketsService = ticketsService;
        this.telegramService = telegramService;
        this.notificationService = notificationService;
    }
    async create(createTicketDto, req) {
        return {
            success: true,
            data: await this.ticketsService.create(createTicketDto, req.user.id),
            message: '工单创建成功'
        };
    }
    async findAll(filterDto, req) {
        if (req.user.role !== 'admin') {
            filterDto.user_id = req.user.id;
        }
        return {
            success: true,
            data: await this.ticketsService.findAll(filterDto),
            message: '工单列表获取成功'
        };
    }
    async getStatistics() {
        return {
            success: true,
            data: await this.ticketsService.getStatistics(),
            message: '工单统计获取成功'
        };
    }
    async findOne(id, req) {
        const ticket = await this.ticketsService.findOne(id);
        if (req.user.role !== 'admin' && ticket.user_id !== req.user.id) {
            return {
                success: false,
                message: '无权访问此工单'
            };
        }
        return {
            success: true,
            data: ticket,
            message: '工单详情获取成功'
        };
    }
    async update(id, updateTicketDto, req) {
        const ticket = await this.ticketsService.findOne(id);
        if (req.user.role !== 'admin' && ticket.user_id !== req.user.id) {
            return {
                success: false,
                message: '无权修改此工单'
            };
        }
        if (req.user.role !== 'admin') {
            const allowedFields = ['subject', 'description', 'priority'];
            const filteredDto = {};
            allowedFields.forEach(field => {
                if (updateTicketDto[field] !== undefined) {
                    filteredDto[field] = updateTicketDto[field];
                }
            });
            updateTicketDto = filteredDto;
        }
        return {
            success: true,
            data: await this.ticketsService.update(id, updateTicketDto, req.user.id),
            message: '工单更新成功'
        };
    }
    async addMessage(id, createMessageDto, req) {
        createMessageDto.ticket_id = id;
        const ticket = await this.ticketsService.findOne(id);
        if (req.user.role !== 'admin' && ticket.user_id !== req.user.id) {
            return {
                success: false,
                message: '无权回复此工单'
            };
        }
        createMessageDto.sender_type = req.user.role === 'admin' ? 'admin' : 'user';
        return {
            success: true,
            data: await this.ticketsService.addMessage(createMessageDto, req.user.id),
            message: '消息发送成功'
        };
    }
    async setSatisfaction(id, satisfactionDto, req) {
        satisfactionDto.ticket_id = id;
        const ticket = await this.ticketsService.findOne(id);
        if (ticket.user_id !== req.user.id) {
            return {
                success: false,
                message: '只能为自己的工单评分'
            };
        }
        return {
            success: true,
            data: await this.ticketsService.setSatisfaction(satisfactionDto),
            message: '满意度评价提交成功'
        };
    }
    async bulkAction(bulkActionDto, req) {
        return {
            success: true,
            data: await this.ticketsService.bulkAction(bulkActionDto, req.user.id),
            message: '批量操作完成'
        };
    }
    async sendBulkNotification(notificationDto) {
        await this.notificationService.sendBulkNotification(notificationDto.user_ids, notificationDto.subject, notificationDto.message);
        return {
            success: true,
            message: '批量通知发送成功'
        };
    }
};
exports.TicketsController = TicketsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ticket_dto_1.CreateTicketDto, Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ticket_dto_1.TicketFilterDto, Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('statistics'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "getStatistics", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, ticket_dto_1.UpdateTicketDto, Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/messages'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, ticket_dto_1.CreateTicketMessageDto, Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "addMessage", null);
__decorate([
    (0, common_1.Post)(':id/satisfaction'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, ticket_dto_1.TicketSatisfactionDto, Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "setSatisfaction", null);
__decorate([
    (0, common_1.Post)('bulk-action'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ticket_dto_1.BulkTicketActionDto, Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "bulkAction", null);
__decorate([
    (0, common_1.Post)('send-notification'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TicketsController.prototype, "sendBulkNotification", null);
exports.TicketsController = TicketsController = __decorate([
    (0, common_1.Controller)('tickets'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [tickets_service_1.TicketsService,
        telegram_service_1.TelegramService,
        notification_service_1.NotificationService])
], TicketsController);
let AdminTicketsController = class AdminTicketsController {
    constructor(ticketsService, notificationService) {
        this.ticketsService = ticketsService;
        this.notificationService = notificationService;
    }
    async findAll(filterDto) {
        return {
            success: true,
            data: await this.ticketsService.findAll(filterDto),
            message: '工单列表获取成功'
        };
    }
    async getDashboard() {
        const stats = await this.ticketsService.getStatistics();
        return {
            success: true,
            data: {
                ...stats,
                recent_tickets: await this.ticketsService.findAll({
                    limit: 10,
                    page: 1
                })
            },
            message: '仪表盘数据获取成功'
        };
    }
    async assignTicket(id, assignedTo, req) {
        return {
            success: true,
            data: await this.ticketsService.update(id, { assigned_to: assignedTo }, req.user.id),
            message: '工单分配成功'
        };
    }
    async escalateTicket(id, req) {
        await this.ticketsService.update(id, { is_escalated: true }, req.user.id);
        await this.notificationService.sendTicketEscalationNotification(id);
        return {
            success: true,
            message: '工单升级成功'
        };
    }
    async closeTicket(id, req) {
        await this.ticketsService.update(id, { status: 'closed' }, req.user.id);
        return {
            success: true,
            message: '工单关闭成功'
        };
    }
    async reopenTicket(id, req) {
        await this.ticketsService.update(id, { status: 'open' }, req.user.id);
        return {
            success: true,
            message: '工单重新开启成功'
        };
    }
};
exports.AdminTicketsController = AdminTicketsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ticket_dto_1.TicketFilterDto]),
    __metadata("design:returntype", Promise)
], AdminTicketsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('dashboard'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminTicketsController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Post)(':id/assign'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)('assigned_to', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Object]),
    __metadata("design:returntype", Promise)
], AdminTicketsController.prototype, "assignTicket", null);
__decorate([
    (0, common_1.Post)(':id/escalate'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminTicketsController.prototype, "escalateTicket", null);
__decorate([
    (0, common_1.Post)(':id/close'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminTicketsController.prototype, "closeTicket", null);
__decorate([
    (0, common_1.Post)(':id/reopen'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminTicketsController.prototype, "reopenTicket", null);
exports.AdminTicketsController = AdminTicketsController = __decorate([
    (0, common_1.Controller)('admin/tickets'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __metadata("design:paramtypes", [tickets_service_1.TicketsService,
        notification_service_1.NotificationService])
], AdminTicketsController);
let TelegramWebhookController = class TelegramWebhookController {
    constructor(telegramService) {
        this.telegramService = telegramService;
    }
    async handleWebhook(update) {
        try {
            if (update.callback_query) {
                await this.telegramService.handleCallback(update.callback_query);
            }
            else if (update.message) {
                await this.telegramService.handleTextMessage(update.message);
            }
            return { ok: true };
        }
        catch (error) {
            console.error('Telegram webhook error:', error);
            return { ok: false };
        }
    }
};
exports.TelegramWebhookController = TelegramWebhookController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TelegramWebhookController.prototype, "handleWebhook", null);
exports.TelegramWebhookController = TelegramWebhookController = __decorate([
    (0, common_1.Controller)('telegram/webhook'),
    __metadata("design:paramtypes", [telegram_service_1.TelegramService])
], TelegramWebhookController);
//# sourceMappingURL=tickets.controller.js.map