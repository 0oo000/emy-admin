import { User } from '../users/users.entity';
import { Plan } from '../plans/plans.entity';
import { EmbyCluster } from '../emby-clusters/emby-clusters.entity';
export declare class EmbyAccount {
    id: number;
    username: string;
    display_name: string;
    emby_user_id: string;
    owner_user_id: number;
    plan_id: number;
    cluster_id: number;
    status: string;
    expires_at: Date;
    notes: string;
    emby_config: any;
    last_login: Date;
    login_count: number;
    is_enabled: boolean;
    owner: User;
    plan: Plan;
    cluster: EmbyCluster;
    created_at: Date;
    updated_at: Date;
}
//# sourceMappingURL=emby-accounts.entity.d.ts.map