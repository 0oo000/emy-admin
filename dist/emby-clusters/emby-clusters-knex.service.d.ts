import { Knex } from 'knex';
import { CreateEmbyClusterDto, UpdateEmbyClusterDto } from './dto/create-emby-cluster.dto';
import { CreateSyncFailureDto, SyncFailureDto } from './dto/sync-failure.dto';
import { HttpService } from '@nestjs/axios';
export declare class EmbyClustersKnexService {
    private readonly knex;
    private httpService;
    private readonly logger;
    constructor(knex: Knex, httpService: HttpService);
    create(createEmbyClusterDto: CreateEmbyClusterDto): Promise<any>;
    findAll(): Promise<any[]>;
    findOne(id: number): Promise<any>;
    update(id: number, updateEmbyClusterDto: UpdateEmbyClusterDto): Promise<any>;
    remove(id: number): Promise<void>;
    getActiveCluster(): Promise<any>;
    private selectClusterByStrategy;
    performHealthCheck(clusterId?: number): Promise<void>;
    private updateClusterHealth;
    private validateEmbyConnection;
    syncAllClusters(): Promise<void>;
    private syncClusterUsers;
    getClusterStats(): Promise<any>;
    createEmbyUserOnCluster(clusterId: number, userData: any): Promise<any>;
    syncUserToAllClusters(userData: any, embyAccountId?: number): Promise<any>;
    updateUserOnAllClusters(embyUserId: string, userData: any, embyAccountId?: number): Promise<any>;
    recordSyncFailure(failureDto: CreateSyncFailureDto): Promise<void>;
    private createSyncFailuresTable;
    getPendingSyncFailures(limit?: number): Promise<SyncFailureDto[]>;
    retrySyncFailure(failureId: number): Promise<boolean>;
    retryAllPendingFailures(): Promise<any>;
    private generateRandomPassword;
    cleanupOldSyncFailures(daysToKeep?: number): Promise<number>;
}
//# sourceMappingURL=emby-clusters-knex.service.d.ts.map