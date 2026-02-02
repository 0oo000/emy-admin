import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EmbyClustersKnexService } from './emby-clusters-knex.service';

@Injectable()
export class EmbyClustersScheduler {
  private readonly logger = new Logger(EmbyClustersScheduler.name);

  constructor(
    private readonly clustersService: EmbyClustersKnexService,
  ) {}

  /**
   * 每5分钟执行一次健康检查
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleHealthCheck() {
    this.logger.log('🏥 Starting scheduled health check for all clusters...');
    
    try {
      await this.clustersService.performHealthCheck();
      this.logger.log('✅ Scheduled health check completed');
    } catch (error: any) {
      this.logger.error(`❌ Scheduled health check failed: ${error.message}`);
    }
  }

  /**
   * 每5分钟重试失败的同步操作
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleRetryFailedSync() {
    this.logger.log('🔄 Starting retry for failed sync operations...');
    
    try {
      const result = await this.clustersService.retryAllPendingFailures();
      this.logger.log(`✅ Retry completed: ${result.success} success, ${result.failed} failed, ${result.total} total`);
    } catch (error: any) {
      this.logger.error(`❌ Retry failed sync operations error: ${error.message}`);
    }
  }

  /**
   * 每小时同步所有集群的用户数量
   */
  @Cron(CronExpression.EVERY_HOUR)
  async handleSyncAllClusters() {
    this.logger.log('🔄 Starting hourly cluster sync...');
    
    try {
      await this.clustersService.syncAllClusters();
      this.logger.log('✅ Hourly cluster sync completed');
    } catch (error: any) {
      this.logger.error(`❌ Hourly cluster sync failed: ${error.message}`);
    }
  }

  /**
   * 每天凌晨2点清理已完成的失败记录（保留30天）
   */
  @Cron('0 2 * * *')
  async handleCleanupOldFailures() {
    this.logger.log('🧹 Starting cleanup of old sync failure records...');
    
    try {
      await this.clustersService.cleanupOldSyncFailures(30);
      this.logger.log('✅ Cleanup completed');
    } catch (error: any) {
      this.logger.error(`❌ Cleanup failed: ${error.message}`);
    }
  }
}

