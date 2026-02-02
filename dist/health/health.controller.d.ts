import { HealthService } from './health.service';
export declare class HealthController {
    private readonly healthService;
    constructor(healthService: HealthService);
    getHealth(): Promise<{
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
//# sourceMappingURL=health.controller.d.ts.map