import { EmbyAccountsService } from './emby-accounts.service';
declare class CreateEmbyAccountDto {
    username: string;
    email: string;
    password: string;
    plan_id: number;
    device_limit: number;
    expires_at: string;
}
declare class SuspendAccountDto {
    reason: string;
    duration_days?: number;
}
declare class ExtendAccountDto {
    months: number;
}
export declare class EmbyAccountsController {
    private readonly embyAccountsService;
    constructor(embyAccountsService: EmbyAccountsService);
    getStats(): Promise<{
        success: boolean;
        data: {
            stats: any;
        };
        message: string;
    }>;
    testConnection(): Promise<{
        success: boolean;
        data: {
            status: string;
            message: string;
            serverInfo?: undefined;
            error?: undefined;
        } | {
            status: string;
            message: string;
            serverInfo: {
                name: any;
                version: any;
                id: any;
            };
            error?: undefined;
        } | {
            status: string;
            message: string;
            error: string;
            serverInfo?: undefined;
        };
    }>;
    findAll(query: any): Promise<{
        success: boolean;
        data: {
            accounts: any[];
            pagination: {
                page: number;
                limit: number;
                total: number;
                totalPages: number;
                hasNext: boolean;
                hasPrev: boolean;
            };
        };
    }>;
    findByUserId(userId: number): Promise<{
        success: boolean;
        data: {
            accounts: any[];
        };
    }>;
    findOne(id: number): Promise<{
        success: boolean;
        data: {
            account: any;
        };
    }>;
    create(createEmbyAccountDto: any): Promise<{
        success: boolean;
        data: {
            account: any;
        };
        message: string;
    }>;
    update(id: number, updateEmbyAccountDto: any): Promise<{
        success: boolean;
        data: {
            account: any;
        };
        message: string;
    }>;
    remove(id: number, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    suspend(id: number, suspendDto: SuspendAccountDto, req: any): Promise<{
        success: boolean;
        data: {
            account: any;
        };
        message: string;
    }>;
    activate(id: number, req: any): Promise<{
        success: boolean;
        data: {
            account: any;
        };
        message: string;
    }>;
    extend(id: number, extendDto: ExtendAccountDto, req: any): Promise<{
        success: boolean;
        data: {
            account: any;
        };
        message: string;
    }>;
    resetPassword(id: number, req: any): Promise<{
        success: boolean;
        data: {
            newPassword: string;
        };
        message: string;
    }>;
    getUsage(id: number): Promise<{
        success: boolean;
        data: {
            usage: {
                accountId: number;
                username: any;
                lastLogin: any;
                totalWatchTime: string;
                devicesUsed: number;
                currentDevices: number;
                bandwidthUsed: string;
                status: any;
            };
        };
        message: string;
    }>;
    batchCreate(batchCreateDto: {
        accounts: CreateEmbyAccountDto[];
        plan_id: number;
    }, req: any): Promise<{
        success: boolean;
        data: {
            accounts: any[];
            count: number;
        };
        message: string;
    }>;
}
export {};
//# sourceMappingURL=emby-accounts.controller.d.ts.map