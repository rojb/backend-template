/**
 * @file index.ts
 * @description Application entry point
 */

import { config } from '@core/config';
import { initializeDatabase, closeDatabase } from '@infrastructure/database/connection';
import { createApp } from '@presentation/app';
import { createLogger } from './infrastructure/logger/LoggerFactory';

const logger = createLogger('Server');

const startServer = async (): Promise<void> => {
  try {
    logger.info('Starting application', {
      app: config.server.appName,
      environment: config.server.nodeEnv,
      port: config.server.port,
    });

    // Initialize database
    await initializeDatabase();

    // Create and start Express app
    const app = createApp();

    const server = app.listen(config.server.port, () => {
      logger.info('Server started successfully', {
        url: `http://localhost:${config.server.port}`,
      });
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string): Promise<void> => {
      logger.info(`Received ${signal} signal, gracefully shutting down...`);

      server.close(async () => {
        await closeDatabase();
        logger.info('Server shut down successfully');
        process.exit(0);
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        logger.error('Forced shutdown due to timeout');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error: Error) => {
      logger.error('Uncaught exception', error);
      process.exit(1);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled rejection', {
        reason,
        promise: String(promise),
      });
      process.exit(1);
    });
  } catch (error) {
    logger.error('Failed to start server', error as Error);
    process.exit(1);
  }
};

// Start the server
startServer();
