import { EmbyClustersKnexService } from './emby-clusters-knex.service';
export declare class EmbyClustersScheduler {
    private readonly clustersService;
    private readonly logger;
    constructor(clustersService: EmbyClustersKnexService);
    handleHealthCheck(): Promise<void>;
    handleRetryFailedSync(): Promise<void>;
    handleSyncAllClusters(): Promise<void>;
    handleCleanupOldFailures(): Promise<void>;
}
//# sourceMappingURL=emby-clusters.scheduler.d.ts.map