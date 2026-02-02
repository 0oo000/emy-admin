import { Module, forwardRef } from '@nestjs/common';
import { EmbyAccountsController } from './emby-accounts.controller';
import { EmbyAccountsService } from './emby-accounts.service';
import { EmbyClustersKnexModule } from '../emby-clusters/emby-clusters-knex.module';

@Module({
  imports: [forwardRef(() => EmbyClustersKnexModule)],
  controllers: [EmbyAccountsController],
  providers: [EmbyAccountsService],
  exports: [EmbyAccountsService],
})
export class EmbyAccountsModule {}
