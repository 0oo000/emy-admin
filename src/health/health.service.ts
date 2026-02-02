import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class HealthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly redisService: RedisService,
  ) {}

  async getHealthStatus() {
    const startTime = process.hrtime();
    
    // Check database
    let databaseStatus = 'healthy';
    try {
      await this.databaseService.query('SELECT 1');
    } catch (error) {
      databaseStatus = 'unhealthy';
    }

    // Check Redis
    let redisStatus = 'healthy';
    try {
      await this.redisService.set('health_check', 'ok', 10);
      const result = await this.redisService.get('health_check');
      if (result !== 'ok') {
        redisStatus = 'unhealthy';
      }
    } catch (error) {
      redisStatus = 'degraded'; // Redis is optional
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
}
