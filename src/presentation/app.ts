/**
 * @file presentation/app.ts
 * @description Express application factory
 */

import express, { Express } from 'express';
import cookieParser from 'cookie-parser';
import { config } from '@core/config';
import { errorHandler, notFoundHandler } from '@presentation/middleware/ErrorHandlingMiddleware';
import authRoutes from '@presentation/routes/authRoutes';
import healthRoutes from '@presentation/routes/healthRoutes';
import { createLogger } from '@/infrastructure/logger/LoggerFactory';

const logger = createLogger('App');

export const createApp = (): Express => {
  const app = express();

  // Middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));
  app.use(cookieParser());

  // Request logging middleware
  app.use((req, res, next) => {
    logger.debug(`${req.method} ${req.path}`, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    next();
  });

  // Health check routes
  app.use('/health', healthRoutes);

  // API routes
  app.use('/api/auth', authRoutes);

  // 404 handler (must be before error handler)
  app.use(notFoundHandler);

  // Error handling middleware (must be last)
  app.use(errorHandler);

  logger.info('Express application configured successfully');

  return app;
};
