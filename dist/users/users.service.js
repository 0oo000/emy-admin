"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const bcrypt = __importStar(require("bcryptjs"));
let UsersService = class UsersService {
    constructor(databaseService) {
        this.databaseService = databaseService;
    }
    async findAll(query = {}) {
        const { page = 1, limit = 10, role, status, search } = query;
        const offset = (page - 1) * limit;
        const knex = this.databaseService.getKnex();
        let queryBuilder = knex('users').select([
            'id',
            'email',
            'role',
            'status',
            'tg_id',
            'tg_username',
            'created_at',
            'updated_at',
        ]);
        if (role) {
            queryBuilder = queryBuilder.where('role', role);
        }
        if (status) {
            queryBuilder = queryBuilder.where('status', status);
        }
        if (search) {
            queryBuilder = queryBuilder.where(function () {
                this.where('email', 'like', `%${search}%`)
                    .orWhere('tg_username', 'like', `%${search}%`);
            });
        }
        const [users, totalResult] = await Promise.all([
            queryBuilder
                .orderBy('created_at', 'desc')
                .limit(limit)
                .offset(offset),
            knex('users').count('* as count').first(),
        ]);
        const total = parseInt(String(totalResult?.count || 0));
        const totalPages = Math.ceil(total / limit);
        return {
            users,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1,
            },
        };
    }
    async findOne(id) {
        const knex = this.databaseService.getKnex();
        const user = await knex('users')
            .select([
            'id',
            'email',
            'role',
            'status',
            'tg_id',
            'tg_username',
            'created_at',
            'updated_at',
        ])
            .where('id', id)
            .first();
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
        return user;
    }
    async findByEmail(email) {
        const knex = this.databaseService.getKnex();
        return knex('users')
            .where('email', email)
            .first();
    }
    async create(createUserDto) {
        const knex = this.databaseService.getKnex();
        const hashedPassword = await bcrypt.hash(createUserDto.password, 12);
        const [userId] = await knex('users').insert({
            email: createUserDto.email,
            password_hash: hashedPassword,
            role: createUserDto.role || 'user',
            status: createUserDto.status || 'active',
            tg_id: createUserDto.tg_id || null,
            tg_username: createUserDto.tg_username || null,
            created_at: new Date(),
            updated_at: new Date(),
        });
        return this.findOne(userId);
    }
    async update(id, updateUserDto) {
        const knex = this.databaseService.getKnex();
        const user = await this.findOne(id);
        const updateData = {
            ...updateUserDto,
            updated_at: new Date(),
        };
        if (updateUserDto.password) {
            updateData.password_hash = await bcrypt.hash(updateUserDto.password, 12);
            delete updateData.password;
        }
        await knex('users')
            .where('id', id)
            .update(updateData);
        return this.findOne(id);
    }
    async remove(id) {
        const knex = this.databaseService.getKnex();
        const user = await this.findOne(id);
        await knex('users')
            .where('id', id)
            .update({
            status: 'banned',
            updated_at: new Date(),
        });
        return { message: 'User banned successfully' };
    }
    async validatePassword(user, password) {
        return bcrypt.compare(password, user.password_hash);
    }
    async updatePassword(userId, newPassword) {
        const knex = this.databaseService.getKnex();
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
        await knex('users')
            .where('id', userId)
            .update({
            password_hash: hashedPassword,
            updated_at: new Date(),
        });
    }
    async changePassword(userId, oldPassword, newPassword) {
        const knex = this.databaseService.getKnex();
        const user = await knex('users')
            .select('id', 'password_hash')
            .where('id', userId)
            .first();
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password_hash);
        if (!isOldPasswordValid) {
            return false;
        }
        await this.updatePassword(userId, newPassword);
        return true;
    }
    async resetPassword(userId) {
        const newPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
        await this.updatePassword(userId, newPassword);
        return newPassword;
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], UsersService);
//# sourceMappingURL=users.service.js.map