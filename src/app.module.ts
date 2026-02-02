import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { join } from 'path';

import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { EmbyAccountsModule } from './emby-accounts/emby-accounts.module';
import { EmbyClustersModule } from './emby-clusters/emby-clusters.module';
import { EmbyClustersKnexModule } from './emby-clusters/emby-clusters-knex.module';
import { TicketsModule } from './tickets/tickets.module';
import { LotteryModule } from './lottery/lottery.module';
import { AdvertisementsModule } from './advertisements/advertisements.module';
import { FinancialModule } from './financial/financial.module';
// import { MonitoringModule } from './monitoring/monitoring.module'; // 暂时禁用 - 缺少entity文件
// import { ReportsModule } from './reports/reports.module'; // 暂时禁用 - 缺少entity文件
// import { SecurityModule } from './security/security.module'; // 暂时禁用 - 缺少entity文件
// import { AutomationModule } from './automation/automation.module'; // 暂时禁用 - 缺少entity文件
import { PlansModule } from './plans/plans.module';
import { OrdersModule } from './orders/orders.module';
import { WalletModule } from './wallet/wallet.module';
import { AgentsModule } from './agents/agents.module';
import { HealthModule } from './health/health.module';
import { RedisModule } from './redis/redis.module';
import { CustomerServiceModule } from './customer-service/customer-service.module';
import { TempApisModule } from './temp-apis/temp-apis.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Scheduled tasks
    ScheduleModule.forRoot(),

    // Rate limiting
    ThrottlerModule.forRoot([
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

    // Static files - 用户门户
    ServeStaticModule.forRoot(
      {
        rootPath: join(__dirname, '..', 'public', 'portal'),
        serveRoot: '/',
        exclude: ['/api*', '/admin*'],
      },
      {
        rootPath: join(__dirname, '..', 'public', 'admin'),
        serveRoot: '/admin',
        exclude: ['/api*'],
      },
    ),

    // TypeORM Configuration - 暂时禁用，使用Knex.js
    // TypeOrmModule.forRootAsync({
    //   imports: [ConfigModule],
    //   useFactory: (configService: ConfigService) => ({
    //     type: 'mysql',
    //     host: configService.get('DB_HOST'),
    //     port: configService.get('DB_PORT'),
    //     username: configService.get('DB_USER'),
    //     password: configService.get('DB_PASSWORD'),
    //     database: configService.get('DB_NAME'),
    //     entities: [__dirname + '/**/*.entity{.ts,.js}'],
    //     synchronize: false, // 生产环境应该设为false
    //     logging: configService.get('NODE_ENV') === 'development',
    //     timezone: '+08:00',
    //     charset: 'utf8mb4',
    //   }),
    //   inject: [ConfigService],
    // }),

    // Core modules
    DatabaseModule,
    RedisModule,
    AuthModule,
    HealthModule,

    // Feature modules
    UsersModule,
    EmbyAccountsModule,
    // EmbyClustersModule, // 暂时禁用 - 使用TypeORM
    EmbyClustersKnexModule, // 使用Knex版本的集群模块
    TicketsModule,
    LotteryModule,
    AdvertisementsModule,
    // FinancialModule, // 暂时禁用 - 使用Knex.js实现
    // MonitoringModule, // 暂时禁用
    // ReportsModule, // 暂时禁用
    // SecurityModule, // 暂时禁用
    // AutomationModule, // 暂时禁用
    PlansModule,
    OrdersModule,
    WalletModule,
    AgentsModule,
    CustomerServiceModule,
    TempApisModule,
  ],
})
export class AppModule {}
