import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RedisService } from '../redis/redis.service';
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    private readonly redisService;
    constructor(usersService: UsersService, jwtService: JwtService, redisService: RedisService);
    validateUser(email: string, password: string): Promise<any>;
    login(user: any): Promise<{
        user: {
            id: any;
            email: any;
            role: any;
            status: any;
        };
        tokens: {
            accessToken: string;
            refreshToken: string;
        };
    }>;
    register(registerDto: any): Promise<{
        user: {
            id: any;
            email: any;
            role: any;
            status: any;
        };
        tokens: {
            accessToken: string;
            refreshToken: string;
        };
    }>;
    refreshToken(refreshToken: string): Promise<{
        user: {
            id: any;
            email: any;
            role: any;
            status: any;
        };
        tokens: {
            accessToken: string;
            refreshToken: string;
        };
    }>;
    logout(userId: number): Promise<{
        message: string;
    }>;
    getProfile(userId: number): Promise<any>;
    changePassword(userId: number, oldPassword: string, newPassword: string): Promise<{
        message: string;
    }>;
    validateToken(token: string): Promise<{
        valid: boolean;
        user: any;
        error?: undefined;
    } | {
        valid: boolean;
        error: string;
        user?: undefined;
    }>;
}
//# sourceMappingURL=auth.service.d.ts.map