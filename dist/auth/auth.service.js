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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const users_service_1 = require("../users/users.service");
const redis_service_1 = require("../redis/redis.service");
let AuthService = class AuthService {
    constructor(usersService, jwtService, redisService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.redisService = redisService;
    }
    async validateUser(email, password) {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            return null;
        }
        if (user.status !== 'active') {
            throw new common_1.UnauthorizedException('Account is not active');
        }
        const isPasswordValid = await this.usersService.validatePassword(user, password);
        if (!isPasswordValid) {
            return null;
        }
        const { password_hash, ...result } = user;
        return result;
    }
    async login(user) {
        const payload = {
            email: user.email,
            sub: user.id,
            role: user.role
        };
        const accessToken = this.jwtService.sign(payload);
        const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });
        await this.redisService.set(`refresh_token:${user.id}`, refreshToken, 7 * 24 * 60 * 60);
        return {
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                status: user.status,
            },
            tokens: {
                accessToken,
                refreshToken,
            },
        };
    }
    async register(registerDto) {
        const existingUser = await this.usersService.findByEmail(registerDto.email);
        if (existingUser) {
            throw new common_1.BadRequestException('User with this email already exists');
        }
        if (!registerDto.email || !registerDto.password) {
            throw new common_1.BadRequestException('Email and password are required');
        }
        const user = await this.usersService.create(registerDto);
        return this.login(user);
    }
    async refreshToken(refreshToken) {
        try {
            const payload = this.jwtService.verify(refreshToken);
            const storedToken = await this.redisService.get(`refresh_token:${payload.sub}`);
            if (!storedToken || storedToken !== refreshToken) {
                throw new common_1.UnauthorizedException('Invalid refresh token');
            }
            const user = await this.usersService.findOne(payload.sub);
            if (!user || user.status !== 'active') {
                throw new common_1.UnauthorizedException('User not found or inactive');
            }
            const newPayload = {
                email: user.email,
                sub: user.id,
                role: user.role
            };
            const accessToken = this.jwtService.sign(newPayload);
            const newRefreshToken = this.jwtService.sign(newPayload, { expiresIn: '7d' });
            await this.redisService.set(`refresh_token:${user.id}`, newRefreshToken, 7 * 24 * 60 * 60);
            return {
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    status: user.status,
                },
                tokens: {
                    accessToken,
                    refreshToken: newRefreshToken,
                },
            };
        }
        catch (error) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
    async logout(userId) {
        await this.redisService.del(`refresh_token:${userId}`);
        return { message: 'Logged out successfully' };
    }
    async getProfile(userId) {
        const user = await this.usersService.findOne(userId);
        if (!user) {
            throw new common_1.UnauthorizedException('用户不存在');
        }
        const { password_hash, ...profile } = user;
        return profile;
    }
    async changePassword(userId, oldPassword, newPassword) {
        const user = await this.usersService.findOne(userId);
        if (!user) {
            throw new common_1.UnauthorizedException('用户不存在');
        }
        const isOldPasswordValid = await this.usersService.validatePassword(user, oldPassword);
        if (!isOldPasswordValid) {
            throw new common_1.BadRequestException('原密码错误');
        }
        if (newPassword.length < 6) {
            throw new common_1.BadRequestException('新密码长度至少6位');
        }
        if (newPassword === oldPassword) {
            throw new common_1.BadRequestException('新密码不能与原密码相同');
        }
        await this.usersService.updatePassword(userId, newPassword);
        await this.redisService.del(`refresh_token:${userId}`);
        return { message: '密码修改成功，请重新登录' };
    }
    async validateToken(token) {
        try {
            const payload = this.jwtService.verify(token);
            const user = await this.usersService.findOne(payload.sub);
            if (!user) {
                throw new common_1.UnauthorizedException('用户不存在');
            }
            return { valid: true, user: payload };
        }
        catch (error) {
            return { valid: false, error: error instanceof Error ? error.message : 'Unknown error' };
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        redis_service_1.RedisService])
], AuthService);
//# sourceMappingURL=auth.service.js.map