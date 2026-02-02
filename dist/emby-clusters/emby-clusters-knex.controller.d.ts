import { EmbyClustersKnexService } from './emby-clusters-knex.service';
import { CreateEmbyClusterDto, UpdateEmbyClusterDto } from './dto/create-emby-cluster.dto';
export declare class EmbyClustersKnexController {
    private readonly embyClustersService;
    constructor(embyClustersService: EmbyClustersKnexService);
    create(createEmbyClusterDto: CreateEmbyClusterDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    findAll(): Promise<{
        success: boolean;
        data: any[];
        message: string;
    }>;
    getStats(): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getActiveCluster(): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    getSyncFailures(): Promise<{
        success: boolean;
        data: import("./dto/sync-failure.dto").SyncFailureDto[];
        message: string;
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    update(id: number, updateEmbyClusterDto: UpdateEmbyClusterDto): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    remove(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    performHealthCheck(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
    performAllHealthChecks(): Promise<{
        success: boolean;
        message: string;
    }>;
    syncAllClusters(): Promise<{
        success: boolean;
        message: string;
    }>;
    retryAllSyncFailures(): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    retrySyncFailure(id: number): Promise<{
        success: boolean;
        message: string;
    }>;
}
//# sourceMappingURL=emby-clusters-knex.controller.d.ts.map