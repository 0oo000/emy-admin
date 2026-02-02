import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { EmbyClustersKnexService } from './emby-clusters-knex.service';
import { EmbyClustersKnexController } from './emby-clusters-knex.controller';
import { EmbyClustersScheduler } from './emby-clusters.scheduler';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 5,
    }),
  ],
  controllers: [EmbyClustersKnexController],
  providers: [EmbyClustersKnexService, EmbyClustersScheduler],
  exports: [EmbyClustersKnexService],
})
export class EmbyClustersKnexModule {}

