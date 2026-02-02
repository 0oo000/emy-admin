"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const userService_1 = require("../services/userService");
const logger_1 = require("../config/logger");
const types_1 = require("../types");
class UserController {
    static async getUsers(req, res) {
        try {
            const { page = '1', limit = '20', role, status, search } = req.query;
            const pageNum = parseInt(page);
            const limitNum = parseInt(limit);
            if (pageNum < 1 || limitNum < 1 || limitNum > 100) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid pagination parameters',
                        code: 'INVALID_PAGINATION'
                    },
                    timestamp: new Date().toISOString()
                });
                return;
            }
            const result = await userService_1.UserService.getUsers({
                page: pageNum,
                limit: limitNum,
                role: role,
                status: status,
                search: search
            });
            res.json({
                success: true,
                data: result,
                timestamp: new Date().toISOString()
            });
        }
        catch (error) {
            logger_1.logger.error('Get users failed:', error);
            res.status(500).json({
                success: false,
                error: {
                    message: 'Internal server error',
                    code: 'INTERNAL_ERROR'
                },
                timestamp: new Date().toISOString()
            });
        }
    }
    static async getUserById(req, res) {
        try {
            const { id } = req.params;
            const user = await userService_1.UserService.findById(id);
            if (!user) {
                res.status(404).json({
                    success: false,
                    error: {
                        message: 'User not found',
                        code: 'USER_NOT_FOUND'
                    },
                    timestamp: new Date().toISOString()
                });
                return;
            }
            res.json({
                success: true,
                data: {
                    user: {
                        id: user.id,
                        email: user.email,
                        username: user.username || user.email,
                        role: user.role,
                        status: user.status,
                        lastLogin: user.last_login || null,
                        createdAt: user.created_at,
                        updatedAt: user.updated_at
                    }
                },
                timestamp: new Date().toISOString()
            });
        }
        catch (error) {
            logger_1.logger.error('Get user by ID failed:', error);
            res.status(500).json({
                success: false,
                error: {
                    message: 'Internal server error',
                    code: 'INTERNAL_ERROR'
                },
                timestamp: new Date().toISOString()
            });
        }
    }
    static async createUser(req, res) {
        try {
            const { email, password, username, role } = req.body;
            if (!email || !password) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Email and password are required',
                        code: 'MISSING_REQUIRED_FIELDS'
                    },
                    timestamp: new Date().toISOString()
                });
                return;
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid email format',
                        code: 'INVALID_EMAIL_FORMAT'
                    },
                    timestamp: new Date().toISOString()
                });
                return;
            }
            if (role && !Object.values(types_1.UserRole).includes(role)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid user role',
                        code: 'INVALID_ROLE'
                    },
                    timestamp: new Date().toISOString()
                });
                return;
            }
            const user = await userService_1.UserService.createUser({
                email,
                password,
                username,
                role: role || types_1.UserRole.USER
            });
            logger_1.logger.info('User created by admin', {
                adminId: req.user?.userId,
                createdUserId: user.id
            });
            res.status(201).json({
                success: true,
                data: {
                    user: {
                        id: user.id,
                        email: user.email,
                        username: user.username || user.email,
                        role: user.role,
                        status: user.status,
                        createdAt: user.created_at
                    }
                },
                timestamp: new Date().toISOString()
            });
        }
        catch (error) {
            logger_1.logger.error('Create user failed:', error);
            res.status(400).json({
                success: false,
                error: {
                    message: error.message,
                    code: 'USER_CREATION_FAILED'
                },
                timestamp: new Date().toISOString()
            });
        }
    }
    static async updateUser(req, res) {
        try {
            const { id } = req.params;
            const { email, username, password, role, status } = req.body;
            const existingUser = await userService_1.UserService.findById(id);
            if (!existingUser) {
                res.status(404).json({
                    success: false,
                    error: {
                        message: 'User not found',
                        code: 'USER_NOT_FOUND'
                    },
                    timestamp: new Date().toISOString()
                });
                return;
            }
            if (email) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    res.status(400).json({
                        success: false,
                        error: {
                            message: 'Invalid email format',
                            code: 'INVALID_EMAIL_FORMAT'
                        },
                        timestamp: new Date().toISOString()
                    });
                    return;
                }
            }
            if (role && !Object.values(types_1.UserRole).includes(role)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid user role',
                        code: 'INVALID_ROLE'
                    },
                    timestamp: new Date().toISOString()
                });
                return;
            }
            if (status && !Object.values(types_1.UserStatus).includes(status)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid user status',
                        code: 'INVALID_STATUS'
                    },
                    timestamp: new Date().toISOString()
                });
                return;
            }
            const updatedUser = await userService_1.UserService.updateUser(id, {
                email,
                username,
                password,
                role,
                status
            });
            logger_1.logger.info('User updated', {
                updatedBy: req.user?.userId,
                updatedUserId: id
            });
            res.json({
                success: true,
                data: {
                    user: {
                        id: updatedUser.id,
                        email: updatedUser.email,
                        username: updatedUser.username || updatedUser.email,
                        role: updatedUser.role,
                        status: updatedUser.status,
                        lastLogin: updatedUser.last_login || null,
                        createdAt: updatedUser.created_at,
                        updatedAt: updatedUser.updated_at
                    }
                },
                timestamp: new Date().toISOString()
            });
        }
        catch (error) {
            logger_1.logger.error('Update user failed:', error);
            res.status(400).json({
                success: false,
                error: {
                    message: error.message,
                    code: 'USER_UPDATE_FAILED'
                },
                timestamp: new Date().toISOString()
            });
        }
    }
    static async deleteUser(req, res) {
        try {
            const { id } = req.params;
            const existingUser = await userService_1.UserService.findById(id);
            if (!existingUser) {
                res.status(404).json({
                    success: false,
                    error: {
                        message: 'User not found',
                        code: 'USER_NOT_FOUND'
                    },
                    timestamp: new Date().toISOString()
                });
                return;
            }
            if (req.user?.userId === id) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Cannot delete your own account',
                        code: 'SELF_DELETION_NOT_ALLOWED'
                    },
                    timestamp: new Date().toISOString()
                });
                return;
            }
            await userService_1.UserService.deleteUser(id);
            logger_1.logger.info('User deleted', {
                deletedBy: req.user?.userId,
                deletedUserId: id
            });
            res.json({
                success: true,
                data: {
                    message: 'User deleted successfully'
                },
                timestamp: new Date().toISOString()
            });
        }
        catch (error) {
            logger_1.logger.error('Delete user failed:', error);
            res.status(500).json({
                success: false,
                error: {
                    message: 'Internal server error',
                    code: 'INTERNAL_ERROR'
                },
                timestamp: new Date().toISOString()
            });
        }
    }
}
exports.UserController = UserController;
//# sourceMappingURL=userController.js.map