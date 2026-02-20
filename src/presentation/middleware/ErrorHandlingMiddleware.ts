/**
 * @file presentation/middleware/ErrorHandlingMiddleware.ts
 * @description Express middleware for centralized error handling
 */

import { Request, Response, NextFunction } from 'express';
import { ApplicationError } from '@core/types';
import { createLogger } from '@/infrastructure/logger/LoggerFactory';

const logger = createLogger('ErrorHandlingMiddleware');

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  const timestamp = new Date().toISOString();

  if (error instanceof ApplicationError) {
    logger.warn('Application error', {
      code: error.code,
      message: error.message,
      statusCode: error.statusCode,
      path: req.path,
      method: req.method,
    });

    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
      timestamp,
    });
    return;
  }

  // Handle unexpected errors
  logger.error('Unexpected error', error);

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
    },
    timestamp,
  });
};

/**
 * Middleware for handling 404 not found
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Cannot ${req.method} ${req.path}`,
    },
    timestamp: new Date().toISOString(),
  });
};
