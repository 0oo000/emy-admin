import { Repository } from 'typeorm';
import { EmbyCluster } from './emby-clusters.entity';
import { CreateEmbyClusterDto, UpdateEmbyClusterDto } from './dto/create-emby-cluster.dto';
import { HttpService } from '@nestjs/axios';
export declare class EmbyClustersService {
    private embyClustersRepository;
    private httpService;
    private readonly logger;
    constructor(embyClustersRepository: Repository<EmbyCluster>, httpService: HttpService);
    create(createEmbyClusterDto: CreateEmbyClusterDto): Promise<EmbyCluster>;
    findAll(): Promise<EmbyCluster[]>;
    findOne(id: number): Promise<EmbyCluster>;
    update(id: number, updateEmbyClusterDto: UpdateEmbyClusterDto): Promise<EmbyCluster>;
    remove(id: number): Promise<void>;
    getActiveCluster(): Promise<EmbyCluster>;
    private selectClusterByStrategy;
    performHealthCheck(clusterId?: number): Promise<void>;
    private updateClusterHealth;
    private validateEmbyConnection;
    syncAllClusters(): Promise<void>;
    private syncClusterUsers;
    getClusterStats(): Promise<any>;
    createEmbyUser(clusterId: number, userData: any): Promise<any>;
    updateEmbyUser(clusterId: number, userId: string, userData: any): Promise<any>;
    deleteEmbyUser(clusterId: number, userId: string): Promise<void>;
    syncUserToAllClusters(userData: any, excludeClusterId?: number): Promise<void>;
}
//# sourceMappingURL=emby-clusters.service.d.ts.map