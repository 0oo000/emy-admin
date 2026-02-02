import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { TicketsService } from './tickets.service';
import { TelegramService } from './telegram.service';
import { NotificationService } from './notification.service';
import { TicketsController, AdminTicketsController, TelegramWebhookController } from './tickets.controller';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule,
    AuthModule,
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 5,
    }),
  ],
  controllers: [TicketsController, AdminTicketsController, TelegramWebhookController],
  providers: [TicketsService, TelegramService, NotificationService],
  exports: [TicketsService, TelegramService, NotificationService],
})
export class TicketsModule {}
