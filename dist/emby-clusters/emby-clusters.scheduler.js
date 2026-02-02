"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EmbyClustersScheduler_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbyClustersScheduler = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const emby_clusters_knex_service_1 = require("./emby-clusters-knex.service");
let EmbyClustersScheduler = EmbyClustersScheduler_1 = class EmbyClustersScheduler {
    constructor(clustersService) {
        this.clustersService = clustersService;
        this.logger = new common_1.Logger(EmbyClustersScheduler_1.name);
    }
    async handleHealthCheck() {
        this.logger.log('🏥 Starting scheduled health check for all clusters...');
        try {
            await this.clustersService.performHealthCheck();
            this.logger.log('✅ Scheduled health check completed');
        }
        catch (error) {
            this.logger.error(`❌ Scheduled health check failed: ${error.message}`);
        }
    }
    async handleRetryFailedSync() {
        this.logger.log('🔄 Starting retry for failed sync operations...');
        try {
            const result = await this.clustersService.retryAllPendingFailures();
            this.logger.log(`✅ Retry completed: ${result.success} success, ${result.failed} failed, ${result.total} total`);
        }
        catch (error) {
            this.logger.error(`❌ Retry failed sync operations error: ${error.message}`);
        }
    }
    async handleSyncAllClusters() {
        this.logger.log('🔄 Starting hourly cluster sync...');
        try {
            await this.clustersService.syncAllClusters();
            this.logger.log('✅ Hourly cluster sync completed');
        }
        catch (error) {
            this.logger.error(`❌ Hourly cluster sync failed: ${error.message}`);
        }
    }
    async handleCleanupOldFailures() {
        this.logger.log('🧹 Starting cleanup of old sync failure records...');
        try {
            await this.clustersService.cleanupOldSyncFailures(30);
            this.logger.log('✅ Cleanup completed');
        }
        catch (error) {
            this.logger.error(`❌ Cleanup failed: ${error.message}`);
        }
    }
};
exports.EmbyClustersScheduler = EmbyClustersScheduler;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersScheduler.prototype, "handleHealthCheck", null);
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersScheduler.prototype, "handleRetryFailedSync", null);
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersScheduler.prototype, "handleSyncAllClusters", null);
__decorate([
    (0, schedule_1.Cron)('0 2 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EmbyClustersScheduler.prototype, "handleCleanupOldFailures", null);
exports.EmbyClustersScheduler = EmbyClustersScheduler = EmbyClustersScheduler_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [emby_clusters_knex_service_1.EmbyClustersKnexService])
], EmbyClustersScheduler);
//# sourceMappingURL=emby-clusters.scheduler.js.map