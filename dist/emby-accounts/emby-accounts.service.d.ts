import { DatabaseService } from '../database/database.service';
import { RedisService } from '../redis/redis.service';
import { ConfigService } from '@nestjs/config';
import { EmbyClustersKnexService } from '../emby-clusters/emby-clusters-knex.service';
export declare class EmbyAccountsService {
    private readonly databaseService;
    private readonly redisService;
    private readonly configService;
    private readonly clustersService;
    constructor(databaseService: DatabaseService, redisService: RedisService, configService: ConfigService, clustersService: EmbyClustersKnexService);
    getStats(): Promise<any>;
    findAll(query?: any): Promise<{
        accounts: any[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNext: boolean;
            hasPrev: boolean;
        };
    }>;
    findOne(id: number): Promise<any>;
    findByUserId(userId: number): Promise<any[]>;
    create(createDto: any): Promise<any>;
    private generateRandomPassword;
    update(id: number, updateDto: any): Promise<any>;
    remove(id: number): Promise<{
        message: string;
    }>;
    testEmbyConnection(): Promise<{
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
    }>;
    suspend(id: number, suspendDto: any, userId: number): Promise<any>;
    activate(id: number, userId: number): Promise<any>;
    extend(id: number, months: number, userId: number): Promise<any>;
    resetPassword(id: number, userId: number): Promise<string>;
    getUsage(id: number): Promise<{
        accountId: number;
        username: any;
        lastLogin: any;
        totalWatchTime: string;
        devicesUsed: number;
        currentDevices: number;
        bandwidthUsed: string;
        status: any;
    }>;
    batchCreate(accounts: any[], planId: number, userId: number): Promise<any[]>;
}
//# sourceMappingURL=emby-accounts.service.d.ts.map