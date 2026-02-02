import { db } from '@/config/database';
import { logger } from '@/config/logger';
import { EmbyAccount, CreateEmbyAccountData, UpdateEmbyAccountData, EmbyAccountStatus } from '@/types';
import embyService from './embyService';

export class EmbyAccountService {
  /**
   * Get account statistics
   */
  static async getAccountStats(): Promise<{
    total: number;
    active: number;
    suspended: number;
    expired: number;
  }> {
    try {
      const [totalResult, activeResult, suspendedResult, expiredResult] = await Promise.all([
        db('emby_accounts').count('* as count').first(),
        db('emby_accounts').where('status', EmbyAccountStatus.ACTIVE).count('* as count').first(),
        db('emby_accounts').where('status', EmbyAccountStatus.SUSPENDED).count('* as count').first(),
        db('emby_accounts').where('expires_at', '<', new Date()).count('* as count').first()
      ]);

      return {
        total: parseInt(totalResult?.count as string) || 0,
        active: parseInt(activeResult?.count as string) || 0,
        suspended: parseInt(suspendedResult?.count as string) || 0,
        expired: parseInt(expiredResult?.count as string) || 0
      };
    } catch (error) {
      logger.error('Failed to get account statistics:', error, { service: 'emby-account-service' });
      throw new Error('Failed to get account statistics');
    }
  }

  /**
   * Get all accounts with pagination
   */
  static async getAllAccounts(page: number = 1, limit: number = 20): Promise<{
    accounts: EmbyAccount[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    try {
      const offset = (page - 1) * limit;

      const [accounts, totalResult] = await Promise.all([
        db('emby_accounts')
          .select('*')
          .orderBy('created_at', 'desc')
          .limit(limit)
          .offset(offset),
        db('emby_accounts').count('* as count').first()
      ]);

      const total = parseInt(totalResult?.count as string) || 0;
      const totalPages = Math.ceil(total / limit);

      return {
        accounts,
        total,
        page,
        totalPages
      };
    } catch (error) {
      logger.error('Failed to get all Emby accounts:', error, { service: 'emby-account-service' });
      throw new Error('Failed to get all Emby accounts');
    }
  }

  /**
   * Get account by ID
   */
  static async getAccountById(accountId: number): Promise<EmbyAccount | null> {
    try {
      const account = await db('emby_accounts')
        .where('id', accountId)
        .first();

      return account || null;
    } catch (error) {
      logger.error(`Failed to get Emby account ${accountId}:`, error, { service: 'emby-account-service' });
      throw new Error(`Failed to get Emby account ${accountId}`);
    }
  }

  /**
   * Get accounts by user ID
   */
  static async getAccountsByUserId(userId: number): Promise<EmbyAccount[]> {
    try {
      const accounts = await db('emby_accounts')
        .where('owner_user_id', userId)
        .orderBy('created_at', 'desc');

      return accounts;
    } catch (error) {
      logger.error(`Failed to get Emby accounts for user ${userId}:`, error, { service: 'emby-account-service' });
      throw new Error(`Failed to get Emby accounts for user ${userId}`);
    }
  }

  /**
   * Create new account
   */
  static async createAccount(data: CreateEmbyAccountData): Promise<EmbyAccount> {
    const trx = await db.transaction();

    try {
      // Generate random password for Emby account
      const password = this.generateRandomPassword();

      // Create user on Emby server
      const embyUser = await embyService.createUser({
        Name: data.username,
        Password: password
      });

      // Create account record in database
      const accountData = {
        username: data.username,
        display_name: data.display_name,
        owner_user_id: data.owner_user_id,
        plan_id: data.plan_id,
        status: EmbyAccountStatus.ACTIVE,
        expires_at: data.expires_at,
        cluster_id: data.cluster_id || 1,
        notes: data.notes || null
      };

      const [insertedId] = await trx('emby_accounts').insert(accountData);
      await trx.commit();

      // Get the created account
      const createdAccount = await this.getAccountById(insertedId);
      if (!createdAccount) {
        throw new Error('Failed to retrieve created account');
      }

      logger.info(`Created Emby account: ${data.username}`, { service: 'emby-account-service' });
      return createdAccount;
    } catch (error) {
      await trx.rollback();
      logger.error(`Failed to create Emby account ${data.username}:`, error, { service: 'emby-account-service' });
      throw new Error('Failed to create Emby account');
    }
  }

  /**
   * Update account
   */
  static async updateAccount(accountId: number, data: UpdateEmbyAccountData): Promise<EmbyAccount> {
    const trx = await db.transaction();

    try {
      // Get existing account
      const existingAccount = await this.getAccountById(accountId);
      if (!existingAccount) {
        throw new Error('Account not found');
      }

      // Update account in database
      await trx('emby_accounts')
        .where('id', accountId)
        .update({
          ...data,
          updated_at: new Date()
        });

      await trx.commit();

      // Get updated account
      const updatedAccount = await this.getAccountById(accountId);
      if (!updatedAccount) {
        throw new Error('Failed to retrieve updated account');
      }

      logger.info(`Updated Emby account: ${existingAccount.username}`, { service: 'emby-account-service' });
      return updatedAccount;
    } catch (error) {
      await trx.rollback();
      logger.error(`Failed to update Emby account ${accountId}:`, error, { service: 'emby-account-service' });
      throw new Error('Failed to update Emby account');
    }
  }

  /**
   * Delete account
   */
  static async deleteAccount(accountId: number): Promise<void> {
    const trx = await db.transaction();

    try {
      // Get existing account
      const existingAccount = await this.getAccountById(accountId);
      if (!existingAccount) {
        throw new Error('Account not found');
      }

      // Delete user from Emby server (if possible)
      try {
        await embyService.deleteUser(existingAccount.username);
      } catch (embyError) {
        logger.warn(`Failed to delete user from Emby server: ${existingAccount.username}`, { service: 'emby-account-service' });
      }

      // Delete account from database
      await trx('emby_accounts').where('id', accountId).del();
      await trx.commit();

      logger.info(`Deleted Emby account: ${existingAccount.username}`, { service: 'emby-account-service' });
    } catch (error) {
      await trx.rollback();
      logger.error(`Failed to delete Emby account ${accountId}:`, error, { service: 'emby-account-service' });
      throw new Error('Failed to delete Emby account');
    }
  }

  /**
   * Suspend account
   */
  static async suspendAccount(accountId: number): Promise<EmbyAccount> {
    return this.updateAccount(accountId, { status: EmbyAccountStatus.SUSPENDED });
  }

  /**
   * Activate account
   */
  static async activateAccount(accountId: number): Promise<EmbyAccount> {
    return this.updateAccount(accountId, { status: EmbyAccountStatus.ACTIVE });
  }

  /**
   * Extend account expiration
   */
  static async extendAccount(accountId: number, newExpirationDate: Date): Promise<EmbyAccount> {
    return this.updateAccount(accountId, { expires_at: newExpirationDate });
  }

  /**
   * Generate random password for Emby accounts
   */
  private static generateRandomPassword(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}
