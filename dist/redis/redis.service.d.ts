export declare class RedisService {
    private readonly redis;
    constructor(redis: any);
    get(key: string): Promise<string | null>;
    set(key: string, value: string, ttl?: number): Promise<void>;
    del(key: string): Promise<void>;
    exists(key: string): Promise<boolean>;
    setJson(key: string, value: any, ttl?: number): Promise<void>;
    getJson<T>(key: string): Promise<T | null>;
}
//# sourceMappingURL=redis.service.d.ts.map