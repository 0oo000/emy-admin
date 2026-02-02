import { Module } from '@nestjs/common';
import { AdvertisementsController } from './advertisements.controller';
import { AdvertisementsService } from './advertisements.service';
import { AdTargetingService } from './ad-targeting.service';
import { AdAnalyticsService } from './ad-analytics.service';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [AdvertisementsController],
  providers: [
    AdvertisementsService,
    AdTargetingService,
    AdAnalyticsService,
  ],
  exports: [
    AdvertisementsService,
    AdTargetingService,
    AdAnalyticsService,
  ],
})
export class AdvertisementsModule {}
