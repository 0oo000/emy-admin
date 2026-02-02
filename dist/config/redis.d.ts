import { RedisClientType } from 'redis';
export declare function connectRedis(): Promise<RedisClientType | null>;
export declare function getRedisClient(): RedisClientType | null;
export declare function closeRedis(): Promise<void>;
export declare class CacheService {
    private client;
    constructor();
    get(key: string): Promise<string | null>;
    set(key: string, value: string, ttl?: number): Promise<boolean>;
    del(key: string): Promise<boolean>;
    exists(key: string): Promise<boolean>;
    setJson(key: string, value: any, ttl?: number): Promise<boolean>;
    getJson<T>(key: string): Promise<T | null>;
}
export declare let cacheService: CacheService | null;
//# sourceMappingURL=redis.d.ts.map