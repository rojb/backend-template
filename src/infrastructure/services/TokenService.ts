/**
 * @file infrastructure/services/TokenService.ts
 * @description JWT token generation and validation service
 */

import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '@core/config';
import { AuthenticationError } from '@core/types';
import type { JWTPayload } from '@core/types';
import { createLogger } from '../logger/LoggerFactory';

const logger = createLogger('TokenService');

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export class TokenService {
  /**
   * Generate access token
   */
  generateAccessToken(userId: string, email: string): string {
    try {
      const payload: JWTPayload = {
        sub: userId,
        email,
        type: 'access',
      };

      const token = jwt.sign(payload, config.jwt.secret, {
        expiresIn: config.jwt.expiration as SignOptions['expiresIn'],
        issuer: config.server.appName,
      });

      logger.debug('Access token generated', { userId, email });
      return token;
    } catch (error) {
      logger.error('Error generating access token', error as Error);
      throw error;
    }
  }

  /**
   * Generate refresh token
   */
  generateRefreshToken(userId: string, email: string): string {
    try {
      const payload: JWTPayload = {
        sub: userId,
        email,
        type: 'refresh',
      };

      const token = jwt.sign(payload, config.jwt.refreshSecret, {
        expiresIn: config.jwt.refreshExpiration as SignOptions['expiresIn'],
        issuer: config.server.appName,
      });

      logger.debug('Refresh token generated', { userId, email });
      return token;
    } catch (error) {
      logger.error('Error generating refresh token', error as Error);
      throw error;
    }
  }

  /**
   * Generate token pair (access + refresh)
   */
  generateTokenPair(userId: string, email: string): TokenPair {
    return {
      accessToken: this.generateAccessToken(userId, email),
      refreshToken: this.generateRefreshToken(userId, email),
    };
  }

  /**
   * Verify and decode access token
   */
  verifyAccessToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, config.jwt.secret, {
        issuer: config.server.appName,
      }) as JWTPayload;

      if (decoded.type !== 'access') {
        throw new AuthenticationError('Invalid token type');
      }

      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AuthenticationError('Access token expired');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AuthenticationError('Invalid access token');
      }
      throw error;
    }
  }

  /**
   * Verify and decode refresh token
   */
  verifyRefreshToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, config.jwt.refreshSecret, {
        issuer: config.server.appName,
      }) as JWTPayload;

      if (decoded.type !== 'refresh') {
        throw new AuthenticationError('Invalid token type');
      }

      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AuthenticationError('Refresh token expired');
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AuthenticationError('Invalid refresh token');
      }
      throw error;
    }
  }

  /**
   * Extract token from Authorization header
   */
  extractTokenFromHeader(authHeader: string | undefined): string {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Missing or invalid Authorization header');
    }
    return authHeader.substring(7);
  }
}

export const tokenService = new TokenService();
