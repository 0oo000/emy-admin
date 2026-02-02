import { Request, Response } from 'express';
import { EmbyAccountService } from '@/services/embyAccountService';
import embyService from '@/services/embyService';
import { logger } from '@/config/logger';
import { CreateEmbyAccountData, UpdateEmbyAccountData } from '@/types';

export class EmbyAccountController {
  /**
   * Test Emby server connection
   */
  static async testEmbyConnection(req: Request, res: Response): Promise<void> {
    try {
      const isConnected = await embyService.testConnection();

      res.json({
        success: true,
        data: {
          connected: isConnected,
          message: isConnected ? 'Emby server connection successful' : 'Emby server connection failed'
        }
      });
    } catch (error) {
      logger.error('Error testing Emby connection:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to test Emby connection'
        }
      });
    }
  }

  /**
   * Get account statistics
   */
  static async getAccountStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = await EmbyAccountService.getAccountStats();

      res.json({
        success: true,
        data: {
          stats
        }
      });
    } catch (error) {
      logger.error('Error getting account statistics:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to get account statistics'
        }
      });
    }
  }

  /**
   * Get all accounts with pagination
   */
  static async getAllAccounts(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      if (page < 1 || limit < 1 || limit > 100) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Invalid pagination parameters. Page must be >= 1, limit must be 1-100.'
          }
        });
        return;
      }

      const result = await EmbyAccountService.getAllAccounts(page, limit);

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
    } catch (error) {
      logger.error('Error getting all Emby accounts:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to get Emby accounts'
        }
      });
    }
  }

  /**
   * Get account by ID
   */
  static async getAccountById(req: Request, res: Response): Promise<void> {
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

      const account = await EmbyAccountService.getAccountById(id);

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
    } catch (error) {
      logger.error('Error getting Emby account by ID:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to get Emby account'
        }
      });
    }
  }

  /**
   * Create new account
   */
  static async createAccount(req: Request, res: Response): Promise<void> {
    try {
      const accountData: CreateEmbyAccountData = req.body;

      // Validate required fields
      if (!accountData.username || !accountData.display_name || !accountData.owner_user_id || !accountData.plan_id || !accountData.expires_at) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Missing required fields: username, display_name, owner_user_id, plan_id, expires_at'
          }
        });
        return;
      }

      const account = await EmbyAccountService.createAccount(accountData);

      res.status(201).json({
        success: true,
        data: {
          account
        }
      });
    } catch (error) {
      logger.error('Error creating Emby account:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to create Emby account'
        }
      });
    }
  }

  /**
   * Update account
   */
  static async updateAccount(req: Request, res: Response): Promise<void> {
    try {
      const { accountId } = req.params;
      const id = parseInt(accountId);
      const updateData: UpdateEmbyAccountData = req.body;

      if (isNaN(id)) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Invalid account ID'
          }
        });
        return;
      }

      const account = await EmbyAccountService.updateAccount(id, updateData);

      res.json({
        success: true,
        data: {
          account
        }
      });
    } catch (error) {
      logger.error('Error updating Emby account:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to update Emby account'
        }
      });
    }
  }

  /**
   * Delete account
   */
  static async deleteAccount(req: Request, res: Response): Promise<void> {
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

      await EmbyAccountService.deleteAccount(id);

      res.json({
        success: true,
        data: {
          message: 'Account deleted successfully'
        }
      });
    } catch (error) {
      logger.error('Error deleting Emby account:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to delete Emby account'
        }
      });
    }
  }

  /**
   * Suspend account
   */
  static async suspendAccount(req: Request, res: Response): Promise<void> {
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

      const account = await EmbyAccountService.suspendAccount(id);

      res.json({
        success: true,
        data: {
          account
        }
      });
    } catch (error) {
      logger.error('Error suspending Emby account:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to suspend Emby account'
        }
      });
    }
  }

  /**
   * Activate account
   */
  static async activateAccount(req: Request, res: Response): Promise<void> {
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

      const account = await EmbyAccountService.activateAccount(id);

      res.json({
        success: true,
        data: {
          account
        }
      });
    } catch (error) {
      logger.error('Error activating Emby account:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to activate Emby account'
        }
      });
    }
  }

  /**
   * Get accounts by user ID
   */
  static async getAccountsByUserId(req: Request, res: Response): Promise<void> {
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

      const accounts = await EmbyAccountService.getAccountsByUserId(id);

      res.json({
        success: true,
        data: {
          accounts
        }
      });
    } catch (error) {
      logger.error('Error getting accounts by user ID:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to get accounts by user ID'
        }
      });
    }
  }

  /**
   * Extend account expiration
   */
  static async extendAccountExpiration(req: Request, res: Response): Promise<void> {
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

      const account = await EmbyAccountService.extendAccount(id, newExpirationDate);

      res.json({
        success: true,
        data: {
          account
        }
      });
    } catch (error) {
      logger.error('Error extending Emby account:', error, { service: 'emby-account-controller' });
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to extend Emby account'
        }
      });
    }
  }
}
