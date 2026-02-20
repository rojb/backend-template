/**
 * @file presentation/middleware/AuthenticationMiddleware.ts
 * @description Express middleware for JWT authentication
 */

import { Request, Response, NextFunction } from 'express';
import { tokenService } from '@infrastructure/services/TokenService';
import { AuthenticationError } from '@core/types';
import type { AuthenticatedUser } from '@core/types';
import { createLogger } from '@/infrastructure/logger/LoggerFactory';

const logger = createLogger('AuthenticationMiddleware');

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

/**
 * Middleware to authenticate requests using JWT from Authorization header
 * Token can be passed in:
 * 1. Authorization header: "Bearer <token>"
 * 2. HTTP-only cookie: "accessToken"
 */
export const authenticateRequest = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    let token: string | undefined;

    // Try to get token from Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader) {
      token = tokenService.extractTokenFromHeader(authHeader);
    }

    // Fallback to HTTP-only cookie
    if (!token) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      logger.debug('No token provided in request');
      throw new AuthenticationError('No authentication token provided');
    }

    const decoded = tokenService.verifyAccessToken(token);

    req.user = {
      id: decoded.sub,
      email: decoded.email,
    };

    logger.debug('Request authenticated successfully', { userId: decoded.sub });
    next();
  } catch (error) {
    logger.warn('Authentication failed', error as Error);

    if (error instanceof AuthenticationError) {
      res.status(error.statusCode).json({
        success: false,
        error: {
          code: error.code,
          message: error.message,
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.status(401).json({
      success: false,
      error: {
        code: 'AUTHENTICATION_ERROR',
        message: 'Unauthorized',
      },
      timestamp: new Date().toISOString(),
    });
  }
};

/**
 * Middleware to require authentication
 * Must be placed after authenticateRequest middleware
 */
export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    logger.debug('Request requires authentication but user not found');
    res.status(401).json({
      success: false,
      error: {
        code: 'AUTHENTICATION_ERROR',
        message: 'Authentication required',
      },
      timestamp: new Date().toISOString(),
    });
    return;
  }
  next();
};
