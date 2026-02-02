"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cacheService = exports.CacheService = void 0;
exports.connectRedis = connectRedis;
exports.getRedisClient = getRedisClient;
exports.closeRedis = closeRedis;
const redis_1 = require("redis");
const logger_1 = require("../utils/logger");
let redisClient;
async function connectRedis() {
    try {
        redisClient = (0, redis_1.createClient)({
            socket: {
                host: process.env.REDIS_HOST || 'localhost',
                port: parseInt(process.env.REDIS_PORT || '6379'),
                connectTimeout: 5000,
                reconnectStrategy: false,
            },
            password: process.env.REDIS_PASSWORD || undefined,
            database: parseInt(process.env.REDIS_DB || '0'),
        });
        redisClient.on('error', (err) => {
            if (!redisClient.isReady) {
                logger_1.logger.warn('Redis connection failed, continuing without cache');
            }
        });
        redisClient.on('connect', () => {
            logger_1.logger.info('Redis client connected');
        });
        redisClient.on('ready', () => {
            logger_1.logger.info('Redis client ready');
            exports.cacheService = new CacheService();
        });
        redisClient.on('end', () => {
            logger_1.logger.info('Redis client disconnected');
        });
        await redisClient.connect();
        return redisClient;
    }
    catch (error) {
        logger_1.logger.warn('Redis connection failed, continuing without cache');
        if (redisClient) {
            try {
                await redisClient.disconnect();
            }
            catch (disconnectError) {
            }
            redisClient = null;
        }
        return null;
    }
}
function getRedisClient() {
    return redisClient || null;
}
async function closeRedis() {
    try {
        if (redisClient) {
            await redisClient.quit();
            logger_1.logger.info('Redis connection closed');
        }
    }
    catch (error) {
        logger_1.logger.error('Error closing Redis connection:', error);
        throw error;
    }
}
class CacheService {
    constructor() {
        this.client = getRedisClient();
    }
    async get(key) {
        if (!this.client)
            return null;
        try {
            return await this.client.get(key);
        }
        catch (error) {
            logger_1.logger.error(`Cache get error for key ${key}:`, error);
            return null;
        }
    }
    async set(key, value, ttl) {
        if (!this.client)
            return false;
        try {
            if (ttl) {
                await this.client.setEx(key, ttl, value);
            }
            else {
                await this.client.set(key, value);
            }
            return true;
        }
        catch (error) {
            logger_1.logger.error(`Cache set error for key ${key}:`, error);
            return false;
        }
    }
    async del(key) {
        if (!this.client)
            return false;
        try {
            await this.client.del(key);
            return true;
        }
        catch (error) {
            logger_1.logger.error(`Cache delete error for key ${key}:`, error);
            return false;
        }
    }
    async exists(key) {
        if (!this.client)
            return false;
        try {
            const result = await this.client.exists(key);
            return result === 1;
        }
        catch (error) {
            logger_1.logger.error(`Cache exists error for key ${key}:`, error);
            return false;
        }
    }
    async setJson(key, value, ttl) {
        if (!this.client)
            return false;
        try {
            const jsonValue = JSON.stringify(value);
            return await this.set(key, jsonValue, ttl);
        }
        catch (error) {
            logger_1.logger.error(`Cache setJson error for key ${key}:`, error);
            return false;
        }
    }
    async getJson(key) {
        if (!this.client)
            return null;
        try {
            const value = await this.get(key);
            if (value) {
                return JSON.parse(value);
            }
            return null;
        }
        catch (error) {
            logger_1.logger.error(`Cache getJson error for key ${key}:`, error);
            return null;
        }
    }
}
exports.CacheService = CacheService;
exports.cacheService = null;
//# sourceMappingURL=redis.js.map