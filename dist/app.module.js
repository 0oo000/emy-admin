"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const throttler_1 = require("@nestjs/throttler");
const serve_static_1 = require("@nestjs/serve-static");
const schedule_1 = require("@nestjs/schedule");
const path_1 = require("path");
const database_module_1 = require("./database/database.module");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const emby_accounts_module_1 = require("./emby-accounts/emby-accounts.module");
const emby_clusters_knex_module_1 = require("./emby-clusters/emby-clusters-knex.module");
const tickets_module_1 = require("./tickets/tickets.module");
const lottery_module_1 = require("./lottery/lottery.module");
const advertisements_module_1 = require("./advertisements/advertisements.module");
const plans_module_1 = require("./plans/plans.module");
const orders_module_1 = require("./orders/orders.module");
const wallet_module_1 = require("./wallet/wallet.module");
const agents_module_1 = require("./agents/agents.module");
const health_module_1 = require("./health/health.module");
const redis_module_1 = require("./redis/redis.module");
const customer_service_module_1 = require("./customer-service/customer-service.module");
const temp_apis_module_1 = require("./temp-apis/temp-apis.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            schedule_1.ScheduleModule.forRoot(),
            throttler_1.ThrottlerModule.forRoot([
                {
                    name: 'short',
                    ttl: 1000,
                    limit: 3,
                },
                {
                    name: 'medium',
                    ttl: 10000,
                    limit: 20,
                },
                {
                    name: 'long',
                    ttl: 60000,
                    limit: 100,
                },
            ]),
            serve_static_1.ServeStaticModule.forRoot({
                rootPath: (0, path_1.join)(__dirname, '..', 'public', 'portal'),
                serveRoot: '/',
                exclude: ['/api*', '/admin*'],
            }, {
                rootPath: (0, path_1.join)(__dirname, '..', 'public', 'admin'),
                serveRoot: '/admin',
                exclude: ['/api*'],
            }),
            database_module_1.DatabaseModule,
            redis_module_1.RedisModule,
            auth_module_1.AuthModule,
            health_module_1.HealthModule,
            users_module_1.UsersModule,
            emby_accounts_module_1.EmbyAccountsModule,
            emby_clusters_knex_module_1.EmbyClustersKnexModule,
            tickets_module_1.TicketsModule,
            lottery_module_1.LotteryModule,
            advertisements_module_1.AdvertisementsModule,
            plans_module_1.PlansModule,
            orders_module_1.OrdersModule,
            wallet_module_1.WalletModule,
            agents_module_1.AgentsModule,
            customer_service_module_1.CustomerServiceModule,
            temp_apis_module_1.TempApisModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map