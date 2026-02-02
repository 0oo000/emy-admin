"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const redis_service_1 = require("../redis/redis.service");
let HealthService = class HealthService {
    constructor(databaseService, redisService) {
        this.databaseService = databaseService;
        this.redisService = redisService;
    }
    async getHealthStatus() {
        const startTime = process.hrtime();
        let databaseStatus = 'healthy';
        try {
            await this.databaseService.query('SELECT 1');
        }
        catch (error) {
            databaseStatus = 'unhealthy';
        }
        let redisStatus = 'healthy';
        try {
            await this.redisService.set('health_check', 'ok', 10);
            const result = await this.redisService.get('health_check');
            if (result !== 'ok') {
                redisStatus = 'unhealthy';
            }
        }
        catch (error) {
            redisStatus = 'degraded';
        }
        const [seconds, nanoseconds] = process.hrtime(startTime);
        const responseTime = seconds * 1000 + nanoseconds / 1000000;
        return {
            status: databaseStatus === 'healthy' ? 'OK' : 'ERROR',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            environment: process.env.NODE_ENV || 'development',
            version: process.env.npm_package_version || '1.0.0',
            responseTime: `${responseTime.toFixed(2)}ms`,
            services: {
                database: databaseStatus,
                redis: redisStatus,
            },
        };
    }
};
exports.HealthService = HealthService;
exports.HealthService = HealthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        redis_service_1.RedisService])
], HealthService);
//# sourceMappingURL=health.service.js.map