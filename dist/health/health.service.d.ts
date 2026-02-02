import { DatabaseService } from '../database/database.service';
import { RedisService } from '../redis/redis.service';
export declare class HealthService {
    private readonly databaseService;
    private readonly redisService;
    constructor(databaseService: DatabaseService, redisService: RedisService);
    getHealthStatus(): Promise<{
        status: string;
        timestamp: string;
        uptime: number;
        environment: string;
        version: string;
        responseTime: string;
        services: {
            database: string;
            redis: string;
        };
    }>;
}
//# sourceMappingURL=health.service.d.ts.map