import { Request, Response, NextFunction } from 'express';
import { verifyToken, extractTokenFromHeader, JwtPayload } from '@/utils/jwt';
import { UserRole } from '@/types';
import { logger } from '@/config/logger';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface User extends JwtPayload {}
  }
}

/**
 * Authentication middleware - verifies JWT token
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Access token is required',
          code: 'MISSING_TOKEN'
        },
        timestamp: new Date().toISOString()
      });
      return;
    }

    const decoded = verifyToken(token);

    // Ensure it's an access token
    if (decoded.type !== 'access') {
      res.status(401).json({
        success: false,
        error: {
          message: 'Invalid token type',
          code: 'INVALID_TOKEN_TYPE'
        },
        timestamp: new Date().toISOString()
      });
      return;
    }

    req.user = decoded;
    next();
  } catch (error) {
    logger.warn('Authentication failed:', { error: (error as Error).message, ip: req.ip });
    
    res.status(401).json({
      success: false,
      error: {
        message: (error as Error).message,
        code: 'AUTHENTICATION_FAILED'
      },
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * Authorization middleware - checks user roles
 */
export function authorize(allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'AUTHENTICATION_REQUIRED'
        },
        timestamp: new Date().toISOString()
      });
      return;
    }

    const userRole = req.user.role as UserRole;
    
    if (!allowedRoles.includes(userRole)) {
      logger.warn('Authorization failed:', { 
        userId: req.user.userId, 
        userRole, 
        allowedRoles,
        ip: req.ip 
      });

      res.status(403).json({
        success: false,
        error: {
          message: 'Insufficient permissions',
          code: 'INSUFFICIENT_PERMISSIONS'
        },
        timestamp: new Date().toISOString()
      });
      return;
    }

    next();
  };
}

/**
 * Optional authentication middleware - doesn't fail if no token
 */
export function optionalAuthenticate(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (token) {
      const decoded = verifyToken(token);
      if (decoded.type === 'access') {
        req.user = decoded;
      }
    }

    next();
  } catch (error) {
    // Silently continue without authentication
    next();
  }
}

/**
 * Admin only middleware
 */
export const adminOnly = authorize([UserRole.ADMIN]);

/**
 * Agent or Admin middleware
 */
export const agentOrAdmin = authorize([UserRole.AGENT, UserRole.ADMIN]);

/**
 * User, Agent or Admin middleware (any authenticated user)
 */
export const anyUser = authorize([UserRole.USER, UserRole.AGENT, UserRole.ADMIN]);

/**
 * Self or Admin middleware - allows users to access their own resources or admins to access any
 */
export function selfOrAdmin(userIdParam: string = 'userId') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'AUTHENTICATION_REQUIRED'
        },
        timestamp: new Date().toISOString()
      });
      return;
    }

    const userRole = req.user.role as UserRole;
    const requestedUserId = req.params[userIdParam];
    const currentUserId = req.user.userId;

    // Admin can access any resource
    if (userRole === UserRole.ADMIN) {
      next();
      return;
    }

    // User can only access their own resources
    if (currentUserId === requestedUserId) {
      next();
      return;
    }

    logger.warn('Self or admin authorization failed:', { 
      userId: currentUserId, 
      requestedUserId,
      userRole,
      ip: req.ip 
    });

    res.status(403).json({
      success: false,
      error: {
        message: 'You can only access your own resources',
        code: 'ACCESS_DENIED'
      },
      timestamp: new Date().toISOString()
    });
  };
}
