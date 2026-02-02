"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbyAccountService = void 0;
const database_1 = require("../config/database");
const logger_1 = require("../config/logger");
const types_1 = require("../types");
const embyService_1 = __importDefault(require("./embyService"));
class EmbyAccountService {
    static async getAccountStats() {
        try {
            const [totalResult, activeResult, suspendedResult, expiredResult] = await Promise.all([
                (0, database_1.db)('emby_accounts').count('* as count').first(),
                (0, database_1.db)('emby_accounts').where('status', types_1.EmbyAccountStatus.ACTIVE).count('* as count').first(),
                (0, database_1.db)('emby_accounts').where('status', types_1.EmbyAccountStatus.SUSPENDED).count('* as count').first(),
                (0, database_1.db)('emby_accounts').where('expires_at', '<', new Date()).count('* as count').first()
            ]);
            return {
                total: parseInt(totalResult?.count) || 0,
                active: parseInt(activeResult?.count) || 0,
                suspended: parseInt(suspendedResult?.count) || 0,
                expired: parseInt(expiredResult?.count) || 0
            };
        }
        catch (error) {
            logger_1.logger.error('Failed to get account statistics:', error, { service: 'emby-account-service' });
            throw new Error('Failed to get account statistics');
        }
    }
    static async getAllAccounts(page = 1, limit = 20) {
        try {
            const offset = (page - 1) * limit;
            const [accounts, totalResult] = await Promise.all([
                (0, database_1.db)('emby_accounts')
                    .select('*')
                    .orderBy('created_at', 'desc')
                    .limit(limit)
                    .offset(offset),
                (0, database_1.db)('emby_accounts').count('* as count').first()
            ]);
            const total = parseInt(totalResult?.count) || 0;
            const totalPages = Math.ceil(total / limit);
            return {
                accounts,
                total,
                page,
                totalPages
            };
        }
        catch (error) {
            logger_1.logger.error('Failed to get all Emby accounts:', error, { service: 'emby-account-service' });
            throw new Error('Failed to get all Emby accounts');
        }
    }
    static async getAccountById(accountId) {
        try {
            const account = await (0, database_1.db)('emby_accounts')
                .where('id', accountId)
                .first();
            return account || null;
        }
        catch (error) {
            logger_1.logger.error(`Failed to get Emby account ${accountId}:`, error, { service: 'emby-account-service' });
            throw new Error(`Failed to get Emby account ${accountId}`);
        }
    }
    static async getAccountsByUserId(userId) {
        try {
            const accounts = await (0, database_1.db)('emby_accounts')
                .where('owner_user_id', userId)
                .orderBy('created_at', 'desc');
            return accounts;
        }
        catch (error) {
            logger_1.logger.error(`Failed to get Emby accounts for user ${userId}:`, error, { service: 'emby-account-service' });
            throw new Error(`Failed to get Emby accounts for user ${userId}`);
        }
    }
    static async createAccount(data) {
        const trx = await database_1.db.transaction();
        try {
            const password = this.generateRandomPassword();
            const embyUser = await embyService_1.default.createUser({
                Name: data.username,
                Password: password
            });
            const accountData = {
                username: data.username,
                display_name: data.display_name,
                owner_user_id: data.owner_user_id,
                plan_id: data.plan_id,
                status: types_1.EmbyAccountStatus.ACTIVE,
                expires_at: data.expires_at,
                cluster_id: data.cluster_id || 1,
                notes: data.notes || null
            };
            const [insertedId] = await trx('emby_accounts').insert(accountData);
            await trx.commit();
            const createdAccount = await this.getAccountById(insertedId);
            if (!createdAccount) {
                throw new Error('Failed to retrieve created account');
            }
            logger_1.logger.info(`Created Emby account: ${data.username}`, { service: 'emby-account-service' });
            return createdAccount;
        }
        catch (error) {
            await trx.rollback();
            logger_1.logger.error(`Failed to create Emby account ${data.username}:`, error, { service: 'emby-account-service' });
            throw new Error('Failed to create Emby account');
        }
    }
    static async updateAccount(accountId, data) {
        const trx = await database_1.db.transaction();
        try {
            const existingAccount = await this.getAccountById(accountId);
            if (!existingAccount) {
                throw new Error('Account not found');
            }
            await trx('emby_accounts')
                .where('id', accountId)
                .update({
                ...data,
                updated_at: new Date()
            });
            await trx.commit();
            const updatedAccount = await this.getAccountById(accountId);
            if (!updatedAccount) {
                throw new Error('Failed to retrieve updated account');
            }
            logger_1.logger.info(`Updated Emby account: ${existingAccount.username}`, { service: 'emby-account-service' });
            return updatedAccount;
        }
        catch (error) {
            await trx.rollback();
            logger_1.logger.error(`Failed to update Emby account ${accountId}:`, error, { service: 'emby-account-service' });
            throw new Error('Failed to update Emby account');
        }
    }
    static async deleteAccount(accountId) {
        const trx = await database_1.db.transaction();
        try {
            const existingAccount = await this.getAccountById(accountId);
            if (!existingAccount) {
                throw new Error('Account not found');
            }
            try {
                await embyService_1.default.deleteUser(existingAccount.username);
            }
            catch (embyError) {
                logger_1.logger.warn(`Failed to delete user from Emby server: ${existingAccount.username}`, { service: 'emby-account-service' });
            }
            await trx('emby_accounts').where('id', accountId).del();
            await trx.commit();
            logger_1.logger.info(`Deleted Emby account: ${existingAccount.username}`, { service: 'emby-account-service' });
        }
        catch (error) {
            await trx.rollback();
            logger_1.logger.error(`Failed to delete Emby account ${accountId}:`, error, { service: 'emby-account-service' });
            throw new Error('Failed to delete Emby account');
        }
    }
    static async suspendAccount(accountId) {
        return this.updateAccount(accountId, { status: types_1.EmbyAccountStatus.SUSPENDED });
    }
    static async activateAccount(accountId) {
        return this.updateAccount(accountId, { status: types_1.EmbyAccountStatus.ACTIVE });
    }
    static async extendAccount(accountId, newExpirationDate) {
        return this.updateAccount(accountId, { expires_at: newExpirationDate });
    }
    static generateRandomPassword() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let password = '';
        for (let i = 0; i < 12; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    }
}
exports.EmbyAccountService = EmbyAccountService;
//# sourceMappingURL=embyAccountService.js.map