import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { LotteryService } from './lottery.service';
import { LotteryDrawService } from './lottery-draw.service';
import { TelegramLotteryService } from './telegram-lottery.service';
import {
  LotteryController,
  LotteryWinnersController,
  AdminLotteryController,
  TelegramLotteryController
} from './lottery.controller';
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
  controllers: [
    LotteryController,
    LotteryWinnersController,
    AdminLotteryController,
    TelegramLotteryController,
  ],
  providers: [
    LotteryService,
    LotteryDrawService,
    TelegramLotteryService,
  ],
  exports: [
    LotteryService,
    LotteryDrawService,
    TelegramLotteryService,
  ],
})
export class LotteryModule {}
