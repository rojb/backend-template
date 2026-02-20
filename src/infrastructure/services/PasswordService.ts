/**
 * @file infrastructure/services/PasswordService.ts
 * @description Password hashing and validation service using bcryptjs
 */

import bcrypt from 'bcryptjs';
import { createLogger } from '../logger/LoggerFactory';

const logger = createLogger('PasswordService');

const SALT_ROUNDS = 12; // Recommended for security

export class PasswordService {
  /**
   * Hash password
   */
  async hashPassword(password: string): Promise<string> {
    try {
      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }

      const salt = await bcrypt.genSalt(SALT_ROUNDS);
      const hashedPassword = await bcrypt.hash(password, salt);
      logger.debug('Password hashed successfully');
      return hashedPassword;
    } catch (error) {
      logger.error('Error hashing password', error as Error);
      throw error;
    }
  }

  /**
   * Compare password with hash
   */
  async comparePassword(password: string, hash: string): Promise<boolean> {
    try {
      const isMatch = await bcrypt.compare(password, hash);
      logger.debug('Password comparison completed', { isMatch });
      return isMatch;
    } catch (error) {
      logger.error('Error comparing password', error as Error);
      throw error;
    }
  }
}

export const passwordService = new PasswordService();
