"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LotteryModule = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const lottery_service_1 = require("./lottery.service");
const lottery_draw_service_1 = require("./lottery-draw.service");
const telegram_lottery_service_1 = require("./telegram-lottery.service");
const lottery_controller_1 = require("./lottery.controller");
const database_module_1 = require("../database/database.module");
const auth_module_1 = require("../auth/auth.module");
let LotteryModule = class LotteryModule {
};
exports.LotteryModule = LotteryModule;
exports.LotteryModule = LotteryModule = __decorate([
    (0, common_1.Module)({
        imports: [
            database_module_1.DatabaseModule,
            config_1.ConfigModule,
            auth_module_1.AuthModule,
            axios_1.HttpModule.register({
                timeout: 10000,
                maxRedirects: 5,
            }),
        ],
        controllers: [
            lottery_controller_1.LotteryController,
            lottery_controller_1.LotteryWinnersController,
            lottery_controller_1.AdminLotteryController,
            lottery_controller_1.TelegramLotteryController,
        ],
        providers: [
            lottery_service_1.LotteryService,
            lottery_draw_service_1.LotteryDrawService,
            telegram_lottery_service_1.TelegramLotteryService,
        ],
        exports: [
            lottery_service_1.LotteryService,
            lottery_draw_service_1.LotteryDrawService,
            telegram_lottery_service_1.TelegramLotteryService,
        ],
    })
], LotteryModule);
//# sourceMappingURL=lottery.module.js.map