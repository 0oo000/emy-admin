"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbyAccountController = void 0;
const embyAccountService_1 = require("../services/embyAccountService");
const embyService_1 = __importDefault(require("../services/embyService"));
const logger_1 = require("../config/logger");
class EmbyAccountController {
    static async testEmbyConnection(req, res) {
        try {
            const isConnected = await embyService_1.default.testConnection();
            res.json({
                success: true,
                data: {
                    connected: isConnected,
                    message: isConnected ? 'Emby server connection successful' : 'Emby server connection failed'
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error testing Emby connection:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to test Emby connection'
                }
            });
        }
    }
    static async getAccountStats(req, res) {
        try {
            const stats = await embyAccountService_1.EmbyAccountService.getAccountStats();
            res.json({
                success: true,
                data: {
                    stats
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error getting account statistics:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to get account statistics'
                }
            });
        }
    }
    static async getAllAccounts(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            if (page < 1 || limit < 1 || limit > 100) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid pagination parameters. Page must be >= 1, limit must be 1-100.'
                    }
                });
                return;
            }
            const result = await embyAccountService_1.EmbyAccountService.getAllAccounts(page, limit);
            res.json({
                success: true,
                data: {
                    accounts: result.accounts,
                    pagination: {
                        page: result.page,
                        limit,
                        total: result.total,
                        totalPages: result.totalPages
                    }
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error getting all Emby accounts:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to get Emby accounts'
                }
            });
        }
    }
    static async getAccountById(req, res) {
        try {
            const { accountId } = req.params;
            const id = parseInt(accountId);
            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid account ID'
                    }
                });
                return;
            }
            const account = await embyAccountService_1.EmbyAccountService.getAccountById(id);
            if (!account) {
                res.status(404).json({
                    success: false,
                    error: {
                        message: 'Account not found'
                    }
                });
                return;
            }
            res.json({
                success: true,
                data: {
                    account
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error getting Emby account by ID:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to get Emby account'
                }
            });
        }
    }
    static async createAccount(req, res) {
        try {
            const accountData = req.body;
            if (!accountData.username || !accountData.display_name || !accountData.owner_user_id || !accountData.plan_id || !accountData.expires_at) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Missing required fields: username, display_name, owner_user_id, plan_id, expires_at'
                    }
                });
                return;
            }
            const account = await embyAccountService_1.EmbyAccountService.createAccount(accountData);
            res.status(201).json({
                success: true,
                data: {
                    account
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error creating Emby account:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to create Emby account'
                }
            });
        }
    }
    static async updateAccount(req, res) {
        try {
            const { accountId } = req.params;
            const id = parseInt(accountId);
            const updateData = req.body;
            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid account ID'
                    }
                });
                return;
            }
            const account = await embyAccountService_1.EmbyAccountService.updateAccount(id, updateData);
            res.json({
                success: true,
                data: {
                    account
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error updating Emby account:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to update Emby account'
                }
            });
        }
    }
    static async deleteAccount(req, res) {
        try {
            const { accountId } = req.params;
            const id = parseInt(accountId);
            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid account ID'
                    }
                });
                return;
            }
            await embyAccountService_1.EmbyAccountService.deleteAccount(id);
            res.json({
                success: true,
                data: {
                    message: 'Account deleted successfully'
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error deleting Emby account:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to delete Emby account'
                }
            });
        }
    }
    static async suspendAccount(req, res) {
        try {
            const { accountId } = req.params;
            const id = parseInt(accountId);
            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid account ID'
                    }
                });
                return;
            }
            const account = await embyAccountService_1.EmbyAccountService.suspendAccount(id);
            res.json({
                success: true,
                data: {
                    account
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error suspending Emby account:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to suspend Emby account'
                }
            });
        }
    }
    static async activateAccount(req, res) {
        try {
            const { accountId } = req.params;
            const id = parseInt(accountId);
            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid account ID'
                    }
                });
                return;
            }
            const account = await embyAccountService_1.EmbyAccountService.activateAccount(id);
            res.json({
                success: true,
                data: {
                    account
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error activating Emby account:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to activate Emby account'
                }
            });
        }
    }
    static async getAccountsByUserId(req, res) {
        try {
            const { userId } = req.params;
            const id = parseInt(userId);
            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid user ID'
                    }
                });
                return;
            }
            const accounts = await embyAccountService_1.EmbyAccountService.getAccountsByUserId(id);
            res.json({
                success: true,
                data: {
                    accounts
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error getting accounts by user ID:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to get accounts by user ID'
                }
            });
        }
    }
    static async extendAccountExpiration(req, res) {
        try {
            const { accountId } = req.params;
            const { expires_at } = req.body;
            const id = parseInt(accountId);
            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid account ID'
                    }
                });
                return;
            }
            if (!expires_at) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'expires_at is required'
                    }
                });
                return;
            }
            const newExpirationDate = new Date(expires_at);
            if (isNaN(newExpirationDate.getTime())) {
                res.status(400).json({
                    success: false,
                    error: {
                        message: 'Invalid expiration date'
                    }
                });
                return;
            }
            const account = await embyAccountService_1.EmbyAccountService.extendAccount(id, newExpirationDate);
            res.json({
                success: true,
                data: {
                    account
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Error extending Emby account:', error, { service: 'emby-account-controller' });
            res.status(500).json({
                success: false,
                error: {
                    message: error instanceof Error ? error.message : 'Failed to extend Emby account'
                }
            });
        }
    }
}
exports.EmbyAccountController = EmbyAccountController;
//# sourceMappingURL=embyAccountController.js.map