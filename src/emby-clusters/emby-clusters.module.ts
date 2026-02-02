import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { EmbyClustersService } from './emby-clusters.service';
import { EmbyClustersController } from './emby-clusters.controller';
import { EmbyCluster } from './emby-clusters.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([EmbyCluster]),
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 5,
    }),
  ],
  controllers: [EmbyClustersController],
  providers: [EmbyClustersService],
  exports: [EmbyClustersService],
})
export class EmbyClustersModule {}
