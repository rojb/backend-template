/**
 * @file infrastructure/database/connection.ts
 * @description Database connection initialization with Drizzle ORM
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { config } from '@core/config';
import { createLogger } from '../logger/LoggerFactory';

const logger = createLogger('DatabaseConnection');

let db: ReturnType<typeof drizzle> | null = null;
let client: ReturnType<typeof postgres> | null = null;

/**
 * Initialize database connection
 */
export const initializeDatabase = async (): Promise<void> => {
  try {
    logger.info('Initializing database connection', { url: config.database.url });

    client = postgres(config.database.url);
    db = drizzle(client);

    logger.info('Database connection established successfully');
  } catch (error) {
    logger.error('Failed to initialize database connection', error as Error);
    throw error;
  }
};

/**
 * Get database instance
 */
export const getDatabase = (): ReturnType<typeof drizzle> => {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
};

/**
 * Close database connection
 */
export const closeDatabase = async (): Promise<void> => {
  try {
    if (client) {
      logger.info('Closing database connection');
      await client.end();
      db = null;
      client = null;
      logger.info('Database connection closed');
    }
  } catch (error) {
    logger.error('Error closing database connection', error as Error);
  }
};
