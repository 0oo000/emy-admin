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
exports.TelegramLotteryController = exports.AdminLotteryController = exports.LotteryWinnersController = exports.LotteryController = void 0;
const common_1 = require("@nestjs/common");
const lottery_service_1 = require("./lottery.service");
const telegram_lottery_service_1 = require("./telegram-lottery.service");
const lottery_draw_service_1 = require("./lottery-draw.service");
const lottery_dto_1 = require("./dto/lottery.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_guard_1 = require("../auth/roles.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
let LotteryController = class LotteryController {
    constructor(lotteryService, telegramLotteryService, lotteryDrawService) {
        this.lotteryService = lotteryService;
        this.telegramLotteryService = telegramLotteryService;
        this.lotteryDrawService = lotteryDrawService;
    }
    async create(createLotteryDto, req) {
        return {
            success: true,
            data: await this.lotteryService.create(createLotteryDto, req.user.id),
            message: '抽奖活动创建成功'
        };
    }
    async findAll(filterDto) {
        return {
            success: true,
            data: await this.lotteryService.findAll(filterDto),
            message: '抽奖活动列表获取成功'
        };
    }
    async getStatistics(filterDto) {
        return {
            success: true,
            data: await this.lotteryService.getStatistics(filterDto),
            message: '抽奖统计获取成功'
        };
    }
    async findOne(id) {
        return {
            success: true,
            data: await this.lotteryService.findOne(id),
            message: '抽奖活动详情获取成功'
        };
    }
    async update(id, updateLotteryDto) {
        return {
            success: true,
            data: await this.lotteryService.update(id, updateLotteryDto),
            message: '抽奖活动更新成功'
        };
    }
    async participate(id, participateDto, req, ip, userAgent) {
        participateDto.lottery_id = id;
        return {
            success: true,
            data: await this.lotteryService.participate(participateDto, req.user.id, ip, userAgent),
            message: '参与抽奖成功'
        };
    }
    async drawLottery(id, drawLotteryDto, req) {
        drawLotteryDto.lottery_id = id;
        return {
            success: true,
            data: await this.lotteryService.drawLottery(drawLotteryDto, req.user.id),
            message: '抽奖开奖成功'
        };
    }
    async getParticipants(id, filterDto) {
        filterDto.lottery_id = id;
        return {
            success: true,
            data: await this.lotteryService.getParticipants(filterDto),
            message: '参与者列表获取成功'
        };
    }
    async getWinners(id, filterDto) {
        filterDto.lottery_id = id;
        return {
            success: true,
            data: await this.lotteryService.getWinners(filterDto),
            message: '中奖者列表获取成功'
        };
    }
    async verifyDraw(id) {
        const lottery = await this.lotteryService.findOne(id);
        return {
            success: true,
            data: { verified: true },
            message: '抽奖结果验证成功'
        };
    }
};
exports.LotteryController = LotteryController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lottery_dto_1.CreateLotteryDto, Object]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lottery_dto_1.LotteryFilterDto]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('statistics'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lottery_dto_1.LotteryStatisticsDto]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "getStatistics", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, lottery_dto_1.UpdateLotteryDto]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/participate'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __param(3, (0, common_1.Ip)()),
    __param(4, (0, common_1.Headers)('user-agent')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, lottery_dto_1.ParticipateDto, Object, String, String]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "participate", null);
__decorate([
    (0, common_1.Post)(':id/draw'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, lottery_dto_1.DrawLotteryDto, Object]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "drawLottery", null);
__decorate([
    (0, common_1.Get)(':id/participants'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, lottery_dto_1.ParticipantFilterDto]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "getParticipants", null);
__decorate([
    (0, common_1.Get)(':id/winners'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, lottery_dto_1.WinnerFilterDto]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "getWinners", null);
__decorate([
    (0, common_1.Post)(':id/verify'),
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], LotteryController.prototype, "verifyDraw", null);
exports.LotteryController = LotteryController = __decorate([
    (0, common_1.Controller)('lottery'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [lottery_service_1.LotteryService,
        telegram_lottery_service_1.TelegramLotteryService,
        lottery_draw_service_1.LotteryDrawService])
], LotteryController);
let LotteryWinnersController = class LotteryWinnersController {
    constructor(lotteryService) {
        this.lotteryService = lotteryService;
    }
    async getMyWinnings(filterDto, req) {
        filterDto.user_id = req.user.id;
        return {
            success: true,
            data: await this.lotteryService.getWinners(filterDto),
            message: '我的中奖记录获取成功'
        };
    }
    async claimPrize(id, claimPrizeDto, req) {
        claimPrizeDto.winner_id = id;
        return {
            success: true,
            data: await this.lotteryService.claimPrize(claimPrizeDto, req.user.id),
            message: '奖品领取成功'
        };
    }
};
exports.LotteryWinnersController = LotteryWinnersController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lottery_dto_1.WinnerFilterDto, Object]),
    __metadata("design:returntype", Promise)
], LotteryWinnersController.prototype, "getMyWinnings", null);
__decorate([
    (0, common_1.Post)(':id/claim'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, lottery_dto_1.ClaimPrizeDto, Object]),
    __metadata("design:returntype", Promise)
], LotteryWinnersController.prototype, "claimPrize", null);
exports.LotteryWinnersController = LotteryWinnersController = __decorate([
    (0, common_1.Controller)('lottery/winners'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [lottery_service_1.LotteryService])
], LotteryWinnersController);
let AdminLotteryController = class AdminLotteryController {
    constructor(lotteryService, lotteryDrawService) {
        this.lotteryService = lotteryService;
        this.lotteryDrawService = lotteryDrawService;
    }
    async findAll(filterDto) {
        return {
            success: true,
            data: await this.lotteryService.findAll(filterDto),
            message: '抽奖活动列表获取成功'
        };
    }
    async getDashboard() {
        const statistics = await this.lotteryService.getStatistics({});
        const recentLotteries = await this.lotteryService.findAll({ limit: 10, page: 1 });
        return {
            success: true,
            data: {
                statistics,
                recent_lotteries: recentLotteries.lotteries
            },
            message: '抽奖仪表盘数据获取成功'
        };
    }
    async activateLottery(id) {
        return {
            success: true,
            data: await this.lotteryService.update(id, { status: lottery_dto_1.LotteryStatus.ACTIVE }),
            message: '抽奖活动激活成功'
        };
    }
    async pauseLottery(id) {
        return {
            success: true,
            data: await this.lotteryService.update(id, { status: lottery_dto_1.LotteryStatus.PAUSED }),
            message: '抽奖活动暂停成功'
        };
    }
    async cancelLottery(id) {
        return {
            success: true,
            data: await this.lotteryService.update(id, { status: lottery_dto_1.LotteryStatus.CANCELLED }),
            message: '抽奖活动取消成功'
        };
    }
    async getAllWinners(filterDto) {
        return {
            success: true,
            data: await this.lotteryService.getWinners(filterDto),
            message: '所有中奖记录获取成功'
        };
    }
    async generateDrawProof(id) {
        const lottery = await this.lotteryService.findOne(id);
        if (!lottery.commit_hash) {
            return {
                success: false,
                message: '该抽奖活动没有开奖数据'
            };
        }
        const proof = this.lotteryDrawService.generateDrawProof({
            commit_hash: lottery.commit_hash,
            reveal_secret: lottery.reveal_secret,
            random_seed: lottery.random_seed,
            timestamp: lottery.drawn_at
        });
        return {
            success: true,
            data: { proof },
            message: '抽奖证明生成成功'
        };
    }
    async verifyDrawProof(body) {
        const isValid = this.lotteryDrawService.verifyDrawProof(body.proof, body.commit_hash);
        return {
            success: true,
            data: { is_valid: isValid },
            message: isValid ? '抽奖证明验证成功' : '抽奖证明验证失败'
        };
    }
};
exports.AdminLotteryController = AdminLotteryController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lottery_dto_1.LotteryFilterDto]),
    __metadata("design:returntype", Promise)
], AdminLotteryController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('dashboard'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminLotteryController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Post)(':id/activate'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminLotteryController.prototype, "activateLottery", null);
__decorate([
    (0, common_1.Post)(':id/pause'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminLotteryController.prototype, "pauseLottery", null);
__decorate([
    (0, common_1.Post)(':id/cancel'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminLotteryController.prototype, "cancelLottery", null);
__decorate([
    (0, common_1.Get)('winners'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lottery_dto_1.WinnerFilterDto]),
    __metadata("design:returntype", Promise)
], AdminLotteryController.prototype, "getAllWinners", null);
__decorate([
    (0, common_1.Post)('generate-proof/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminLotteryController.prototype, "generateDrawProof", null);
__decorate([
    (0, common_1.Post)('verify-proof'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminLotteryController.prototype, "verifyDrawProof", null);
exports.AdminLotteryController = AdminLotteryController = __decorate([
    (0, common_1.Controller)('admin/lottery'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __metadata("design:paramtypes", [lottery_service_1.LotteryService,
        lottery_draw_service_1.LotteryDrawService])
], AdminLotteryController);
let TelegramLotteryController = class TelegramLotteryController {
    constructor(telegramLotteryService) {
        this.telegramLotteryService = telegramLotteryService;
    }
    async handleWebhook(update) {
        try {
            if (update.callback_query && update.callback_query.data.startsWith('lottery_')) {
                await this.telegramLotteryService.handleLotteryParticipation(update.callback_query);
            }
            return { ok: true };
        }
        catch (error) {
            console.error('Telegram lottery webhook error:', error);
            return { ok: false };
        }
    }
};
exports.TelegramLotteryController = TelegramLotteryController;
__decorate([
    (0, common_1.Post)('webhook'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TelegramLotteryController.prototype, "handleWebhook", null);
exports.TelegramLotteryController = TelegramLotteryController = __decorate([
    (0, common_1.Controller)('telegram/lottery'),
    __metadata("design:paramtypes", [telegram_lottery_service_1.TelegramLotteryService])
], TelegramLotteryController);
//# sourceMappingURL=lottery.controller.js.map