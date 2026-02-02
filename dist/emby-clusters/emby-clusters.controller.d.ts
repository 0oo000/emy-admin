import { EmbyClustersService } from './emby-clusters.service';
import { CreateEmbyClusterDto, UpdateEmbyClusterDto } from './dto/create-emby-cluster.dto';
export declare class EmbyClustersController {
    private readonly embyClustersService;
    constructor(embyClustersService: EmbyClustersService);
    create(createEmbyClusterDto: CreateEmbyClusterDto): Promise<{
        success: boolean;
        data: import("./emby-clusters.entity").EmbyCluster;
        message: string;
    }>;
    findAll(): Promise<{
        success: boolean;
        data: import("./emby-clusters.entity").EmbyCluster[];
        message: string;
    }>;
    getStats(): Promise<{
        success: boolean;
        data: any;
        message: string;
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: import("./emby-clusters.entity").EmbyCluster;
        message: string;
    }>;
    update(id: number, updateEmbyClusterDto: UpdateEmbyClusterDto): Promise<{
        success: boolean;
        data: import("./emby-clusters.entity").EmbyCluster;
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
    getActiveCluster(): Promise<{
        success: boolean;
        data: import("./emby-clusters.entity").EmbyCluster;
        message: string;
    }>;
}
//# sourceMappingURL=emby-clusters.controller.d.ts.map