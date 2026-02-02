export declare class CreateEmbyClusterDto {
    name: string;
    url: string;
    api_key: string;
    status?: string;
    priority?: number;
    notes?: string;
    max_users?: number;
    load_balance_strategy?: string;
    auto_sync?: boolean;
    region?: string;
}
export declare class UpdateEmbyClusterDto {
    name?: string;
    url?: string;
    api_key?: string;
    status?: string;
    priority?: number;
    notes?: string;
    max_users?: number;
    load_balance_strategy?: string;
    auto_sync?: boolean;
    region?: string;
}
export declare class EmbyClusterHealthDto {
    cpu_usage: number;
    memory_usage: number;
    bandwidth_usage: number;
    active_streams: number;
    current_users: number;
    is_online: boolean;
    response_time: number;
    server_info?: any;
    version?: string;
}
//# sourceMappingURL=create-emby-cluster.dto.d.ts.map