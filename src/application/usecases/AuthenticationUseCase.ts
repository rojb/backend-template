/**
 * @file application/usecases/AuthenticationUseCase.ts
 * @description Authentication business logic
 */

import { tokenService } from '@infrastructure/services/TokenService';
import { passwordService } from '@infrastructure/services/PasswordService';
import { UserRepository } from '@infrastructure/repositories/UserRepository';
import {
  AuthenticationError,
  ConflictError,
  ValidationError,
  AuthenticatedUser,
} from '@core/types';
import type { IUserRepository } from '@domain/repositories/IUserRepository';
import type { TokenPair } from '@infrastructure/services/TokenService';
import type { User } from '@infrastructure/database/schema';
import { createLogger } from '@/infrastructure/logger/LoggerFactory';

const logger = createLogger('AuthenticationUseCase');

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  passwordConfirmation: string;
  firstName?: string;
  lastName?: string;
}

export interface AuthenticationResponse {
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
  tokens: TokenPair;
}

export interface RefreshTokenResponse {
  tokens: TokenPair;
}

export class AuthenticationUseCase {
  private userRepository: IUserRepository;

  constructor(userRepository?: IUserRepository) {
    this.userRepository = userRepository || new UserRepository();
  }

  /**
   * Register new user
   */
  async register(request: RegisterRequest): Promise<AuthenticationResponse> {
    try {
      this.validateRegisterRequest(request);

      const existingUser = await this.userRepository.findByEmail(request.email);
      if (existingUser) {
        logger.warn('Registration attempt with existing email', { email: request.email });
        throw new ConflictError('Email already registered');
      }

      const hashedPassword = await passwordService.hashPassword(request.password);

      const newUser = await this.userRepository.create({
        email: request.email,
        password: hashedPassword,
        firstName: request.firstName,
        lastName: request.lastName,
      });

      const tokens = tokenService.generateTokenPair(newUser.id, newUser.email);

      logger.info('User registered successfully', { userId: newUser.id, email: newUser.email });

      return {
        user: {
          id: newUser.id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
        },
        tokens,
      };
    } catch (error) {
      logger.error('Error during registration', error as Error);
      throw error;
    }
  }

  /**
   * Login user
   */
  async login(request: LoginRequest): Promise<AuthenticationResponse> {
    try {
      this.validateLoginRequest(request);

      const user = await this.userRepository.findByEmail(request.email);
      if (!user) {
        logger.warn('Login attempt with non-existent email', { email: request.email });
        throw new AuthenticationError('Invalid email or password');
      }

      if (!user.isActive) {
        logger.warn('Login attempt with inactive user', { userId: user.id });
        throw new AuthenticationError('User account is inactive');
      }

      const isPasswordValid = await passwordService.comparePassword(request.password, user.password);
      if (!isPasswordValid) {
        logger.warn('Failed login attempt', { userId: user.id, email: user.email });
        throw new AuthenticationError('Invalid email or password');
      }

      const tokens = tokenService.generateTokenPair(user.id, user.email);

      logger.info('User logged in successfully', { userId: user.id, email: user.email });

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        tokens,
      };
    } catch (error) {
      logger.error('Error during login', error as Error);
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    try {
      const decoded = tokenService.verifyRefreshToken(refreshToken);

      const user = await this.userRepository.findById(decoded.sub);
      if (!user) {
        logger.warn('Refresh token used for non-existent user', { userId: decoded.sub });
        throw new AuthenticationError('User not found');
      }

      if (!user.isActive) {
        logger.warn('Refresh token used for inactive user', { userId: user.id });
        throw new AuthenticationError('User account is inactive');
      }

      const tokens = tokenService.generateTokenPair(user.id, user.email);

      logger.info('Token refreshed successfully', { userId: user.id });

      return { tokens };
    } catch (error) {
      logger.error('Error during token refresh', error as Error);
      throw error;
    }
  }

  /**
   * Get authenticated user
   */
  async getAuthenticatedUser(userId: string): Promise<User> {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new AuthenticationError('User not found');
      }

      return user;
    } catch (error) {
      logger.error('Error fetching authenticated user', error as Error);
      throw error;
    }
  }

  private validateRegisterRequest(request: RegisterRequest): void {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(request.email)) {
      throw new ValidationError('Invalid email format');
    }

    if (request.password.length < 8) {
      throw new ValidationError('Password must be at least 8 characters long');
    }

    if (request.password !== request.passwordConfirmation) {
      throw new ValidationError('Passwords do not match');
    }
  }

  private validateLoginRequest(request: LoginRequest): void {
    if (!request.email || !request.password) {
      throw new ValidationError('Email and password are required');
    }
  }
}

export const authenticationUseCase = new AuthenticationUseCase();
