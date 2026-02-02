import { EmbyAccount } from '../emby-accounts/emby-accounts.entity';
export declare class EmbyCluster {
    id: number;
    name: string;
    url: string;
    api_key: string;
    status: string;
    priority: number;
    notes: string;
    max_users: number;
    current_users: number;
    cpu_usage: number;
    memory_usage: number;
    bandwidth_usage: number;
    active_streams: number;
    load_balance_strategy: string;
    server_info: any;
    last_health_check: Date;
    auto_sync: boolean;
    region: string;
    version: string;
    is_online: boolean;
    response_time: number;
    emby_accounts: EmbyAccount[];
    created_at: Date;
    updated_at: Date;
}
//# sourceMappingURL=emby-clusters.entity.d.ts.map