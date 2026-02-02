export interface SyncFailureDto {
    id?: number;
    cluster_id: number;
    operation_type: 'create_user' | 'update_user' | 'delete_user' | 'update_policy' | 'reset_password';
    emby_account_id?: number;
    user_data: any;
    error_message: string;
    retry_count: number;
    status: 'pending' | 'retrying' | 'failed' | 'completed';
    last_retry_at?: Date;
    created_at?: Date;
    updated_at?: Date;
}
export interface CreateSyncFailureDto {
    cluster_id: number;
    operation_type: 'create_user' | 'update_user' | 'delete_user' | 'update_policy' | 'reset_password';
    emby_account_id?: number;
    user_data: any;
    error_message: string;
}
//# sourceMappingURL=sync-failure.dto.d.ts.map