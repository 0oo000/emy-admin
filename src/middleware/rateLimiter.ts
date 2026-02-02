import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

/**
 * General rate limiter for API endpoints
 */
export const rateLimitGeneral = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: {
        message: 'Too many requests from this IP, please try again later',
        code: 'RATE_LIMIT_EXCEEDED'
      },
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Strict rate limiter for sensitive endpoints (auth, password reset, etc.)
 */
export const rateLimitStrict = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: 'Too many attempts from this IP, please try again later',
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: {
        message: 'Too many attempts from this IP, please try again later',
        code: 'RATE_LIMIT_EXCEEDED'
      },
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Very strict rate limiter for password reset and other critical operations
 */
export const rateLimitVeryStrict = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit each IP to 3 requests per hour
  message: 'Too many attempts from this IP, please try again in an hour',
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: {
        message: 'Too many attempts from this IP, please try again in an hour',
        code: 'RATE_LIMIT_EXCEEDED'
      },
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Lenient rate limiter for read operations
 */
export const rateLimitLenient = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: {
        message: 'Too many requests from this IP, please try again later',
        code: 'RATE_LIMIT_EXCEEDED'
      },
      timestamp: new Date().toISOString()
    });
  }
});
