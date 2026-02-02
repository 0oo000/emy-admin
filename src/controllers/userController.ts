import { Request, Response } from 'express';
import { UserService } from '@/services/userService';
import { logger } from '@/config/logger';
import { UserRole, UserStatus } from '@/types';

export class UserController {
  /**
   * Get users list with pagination and filters
   */
  static async getUsers(req: Request, res: Response): Promise<void> {
    try {
      const {
        page = '1',
        limit = '20',
        role,
        status,
        search
      } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);

      // Validate pagination parameters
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

      const result = await UserService.getUsers({
        page: pageNum,
        limit: limitNum,
        role: role as UserRole,
        status: status as UserStatus,
        search: search as string
      });

      res.json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Get users failed:', error);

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

  /**
   * Get user by ID
   */
  static async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const user = await UserService.findById(id);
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
    } catch (error) {
      logger.error('Get user by ID failed:', error);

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

  /**
   * Create new user (admin only)
   */
  static async createUser(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, username, role } = req.body;

      // Validate required fields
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

      // Validate email format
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

      // Validate role if provided
      if (role && !Object.values(UserRole).includes(role)) {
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

      const user = await UserService.createUser({
        email,
        password,
        username,
        role: role || UserRole.USER
      });

      logger.info('User created by admin', { 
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
    } catch (error) {
      logger.error('Create user failed:', error);

      res.status(400).json({
        success: false,
        error: {
          message: (error as Error).message,
          code: 'USER_CREATION_FAILED'
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Update user
   */
  static async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { email, username, password, role, status } = req.body;

      // Check if user exists
      const existingUser = await UserService.findById(id);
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

      // Validate email format if provided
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

      // Validate role if provided
      if (role && !Object.values(UserRole).includes(role)) {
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

      // Validate status if provided
      if (status && !Object.values(UserStatus).includes(status)) {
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

      const updatedUser = await UserService.updateUser(id, {
        email,
        username,
        password,
        role,
        status
      });

      logger.info('User updated', { 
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
    } catch (error) {
      logger.error('Update user failed:', error);

      res.status(400).json({
        success: false,
        error: {
          message: (error as Error).message,
          code: 'USER_UPDATE_FAILED'
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Delete user (soft delete)
   */
  static async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      // Check if user exists
      const existingUser = await UserService.findById(id);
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

      // Prevent self-deletion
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

      await UserService.deleteUser(id);

      logger.info('User deleted', { 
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
    } catch (error) {
      logger.error('Delete user failed:', error);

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
