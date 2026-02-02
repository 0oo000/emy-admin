"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketsModule = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const tickets_service_1 = require("./tickets.service");
const telegram_service_1 = require("./telegram.service");
const notification_service_1 = require("./notification.service");
const tickets_controller_1 = require("./tickets.controller");
const database_module_1 = require("../database/database.module");
const auth_module_1 = require("../auth/auth.module");
let TicketsModule = class TicketsModule {
};
exports.TicketsModule = TicketsModule;
exports.TicketsModule = TicketsModule = __decorate([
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
        controllers: [tickets_controller_1.TicketsController, tickets_controller_1.AdminTicketsController, tickets_controller_1.TelegramWebhookController],
        providers: [tickets_service_1.TicketsService, telegram_service_1.TelegramService, notification_service_1.NotificationService],
        exports: [tickets_service_1.TicketsService, telegram_service_1.TelegramService, notification_service_1.NotificationService],
    })
], TicketsModule);
//# sourceMappingURL=tickets.module.js.map