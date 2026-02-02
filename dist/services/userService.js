"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const database_1 = require("../config/database");
const types_1 = require("../types");
const password_1 = require("../utils/password");
const logger_1 = require("../config/logger");
const uuid_1 = require("uuid");
class UserService {
    static async createUser(userData) {
        const { email, password, username, role = types_1.UserRole.USER } = userData;
        const passwordValidation = (0, password_1.validatePasswordStrength)(password);
        if (!passwordValidation.isValid) {
            throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
        }
        const existingUser = await this.findByEmail(email);
        if (existingUser) {
            throw new Error('User with this email already exists');
        }
        if (username) {
            const existingUsername = await this.findByUsername(username);
            if (existingUsername) {
                throw new Error('Username is already taken');
            }
        }
        const hashedPassword = await (0, password_1.hashPassword)(password);
        const userId = (0, uuid_1.v4)();
        const now = new Date();
        const [insertId] = await (0, database_1.db)('users').insert({
            id: userId,
            email,
            password: hashedPassword,
            username: username || null,
            role,
            status: types_1.UserStatus.ACTIVE,
            created_at: now,
            updated_at: now
        });
        logger_1.logger.info('User created successfully', { userId, email, role });
        const user = await this.findById(userId);
        if (!user) {
            throw new Error('Failed to retrieve created user');
        }
        return user;
    }
    static async findById(id) {
        const users = await (0, database_1.db)('users')
            .select('id', 'email', 'username', 'role', 'status', 'last_login', 'created_at', 'updated_at')
            .where('id', id)
            .limit(1);
        return users[0] || null;
    }
    static async findByEmail(email) {
        const users = await (0, database_1.db)('users')
            .select('id', 'email', 'username', 'role', 'status', 'last_login', 'created_at', 'updated_at')
            .where('email', email)
            .limit(1);
        return users[0] || null;
    }
    static async findByUsername(username) {
        const users = await (0, database_1.db)('users')
            .select('id', 'email', 'username', 'role', 'status', 'last_login', 'created_at', 'updated_at')
            .where('username', username)
            .limit(1);
        return users[0] || null;
    }
    static async findByEmailWithPassword(email) {
        const users = await (0, database_1.db)('users')
            .select('*')
            .where('email', email)
            .limit(1);
        return users[0] || null;
    }
    static async authenticateUser(email, password) {
        const user = await this.findByEmailWithPassword(email);
        if (!user) {
            throw new Error('Invalid email or password');
        }
        if (user.status !== types_1.UserStatus.ACTIVE) {
            throw new Error('Account is not active');
        }
        const isPasswordValid = await (0, password_1.comparePassword)(password, user.password);
        if (!isPasswordValid) {
            throw new Error('Invalid email or password');
        }
        await this.updateLastLogin(user.id);
        logger_1.logger.info('User authenticated successfully', { userId: user.id, email });
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    static async updateUser(id, updateData) {
        const user = await this.findById(id);
        if (!user) {
            throw new Error('User not found');
        }
        const updateFields = {
            updated_at: new Date()
        };
        if (updateData.username !== undefined) {
            if (updateData.username && updateData.username !== user.username) {
                const existingUsername = await this.findByUsername(updateData.username);
                if (existingUsername && existingUsername.id !== id) {
                    throw new Error('Username is already taken');
                }
            }
            updateFields.username = updateData.username || null;
        }
        if (updateData.email && updateData.email !== user.email) {
            const existingEmail = await this.findByEmail(updateData.email);
            if (existingEmail && existingEmail.id !== id) {
                throw new Error('Email is already taken');
            }
            updateFields.email = updateData.email;
        }
        if (updateData.password) {
            const passwordValidation = (0, password_1.validatePasswordStrength)(updateData.password);
            if (!passwordValidation.isValid) {
                throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
            }
            updateFields.password = await (0, password_1.hashPassword)(updateData.password);
        }
        if (updateData.role !== undefined) {
            updateFields.role = updateData.role;
        }
        if (updateData.status !== undefined) {
            updateFields.status = updateData.status;
        }
        await (0, database_1.db)('users').where('id', id).update(updateFields);
        logger_1.logger.info('User updated successfully', { userId: id, updatedFields: Object.keys(updateFields) });
        const updatedUser = await this.findById(id);
        if (!updatedUser) {
            throw new Error('Failed to retrieve updated user');
        }
        return updatedUser;
    }
    static async updateLastLogin(id) {
        await (0, database_1.db)('users').where('id', id).update({
            last_login: new Date()
        });
    }
    static async deleteUser(id) {
        const user = await this.findById(id);
        if (!user) {
            throw new Error('User not found');
        }
        await (0, database_1.db)('users').where('id', id).update({
            status: types_1.UserStatus.DELETED,
            updated_at: new Date()
        });
        logger_1.logger.info('User deleted successfully', { userId: id });
    }
    static async getUsers(options = {}) {
        const { page = 1, limit = 20, role, status, search } = options;
        const offset = (page - 1) * limit;
        let query = (0, database_1.db)('users')
            .select('id', 'email', 'username', 'role', 'status', 'last_login', 'created_at', 'updated_at');
        if (role) {
            query = query.where('role', role);
        }
        if (status) {
            query = query.where('status', status);
        }
        if (search) {
            query = query.where(function () {
                this.where('email', 'like', `%${search}%`)
                    .orWhere('username', 'like', `%${search}%`);
            });
        }
        const totalQuery = query.clone();
        const [{ count }] = await totalQuery.count('* as count');
        const total = parseInt(count);
        const users = await query
            .orderBy('created_at', 'desc')
            .limit(limit)
            .offset(offset);
        return {
            users,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }
}
exports.UserService = UserService;
//# sourceMappingURL=userService.js.map