/**
 * @file presentation/controllers/AuthenticationController.ts
 * @description HTTP request handlers for authentication endpoints
 */

import { Request, Response } from 'express';
import { authenticationUseCase } from '@application/usecases/AuthenticationUseCase';
import { config } from '@core/config';
import type {
  LoginRequest,
  RegisterRequest,
  AuthenticationResponse,
  RefreshTokenResponse,
} from '@application/usecases/AuthenticationUseCase';
import { createLogger } from '@/infrastructure/logger/LoggerFactory';

const logger = createLogger('AuthenticationController');

export class AuthenticationController {
  /**
   * Register endpoint
   * POST /auth/register
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, passwordConfirmation, firstName, lastName } = req.body;

      const registerRequest: RegisterRequest = {
        email,
        password,
        passwordConfirmation,
        firstName,
        lastName,
      };

      const result = await authenticationUseCase.register(registerRequest);

      this.setAuthCookies(res, result.tokens);

      res.status(201).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in register endpoint', error as Error);
      throw error;
    }
  }

  /**
   * Login endpoint
   * POST /auth/login
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      const loginRequest: LoginRequest = {
        email,
        password,
      };

      const result = await authenticationUseCase.login(loginRequest);

      this.setAuthCookies(res, result.tokens);

      res.status(200).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in login endpoint', error as Error);
      throw error;
    }
  }

  /**
   * Refresh token endpoint
   * POST /auth/refresh
   */
  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies.refreshToken;

      if (!refreshToken) {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: 'Refresh token not found',
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const result = await authenticationUseCase.refreshToken(refreshToken);

      this.setAuthCookies(res, result.tokens);

      res.status(200).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in refresh token endpoint', error as Error);
      throw error;
    }
  }

  /**
   * Logout endpoint
   * POST /auth/logout
   */
  async logout(req: Request, res: Response): Promise<void> {
    try {
      this.clearAuthCookies(res);

      res.status(200).json({
        success: true,
        data: { message: 'Logged out successfully' },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in logout endpoint', error as Error);
      throw error;
    }
  }

  /**
   * Get current user endpoint
   * GET /auth/me
   */
  async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: 'User not authenticated',
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const user = await authenticationUseCase.getAuthenticatedUser(req.user.id);

      res.status(200).json({
        success: true,
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          isActive: user.isActive,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Error in getCurrentUser endpoint', error as Error);
      throw error;
    }
  }

  /**
   * Set authentication cookies
   */
  private setAuthCookies(
    res: Response,
    tokens: { accessToken: string; refreshToken: string }
  ): void {
    const cookieOptions = {
      httpOnly: config.cookie.httpOnly,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite as 'strict' | 'lax' | 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    res.cookie('accessToken', tokens.accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie('refreshToken', tokens.refreshToken, cookieOptions);
  }

  /**
   * Clear authentication cookies
   */
  private clearAuthCookies(res: Response): void {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
  }
}

export const authenticationController = new AuthenticationController();
