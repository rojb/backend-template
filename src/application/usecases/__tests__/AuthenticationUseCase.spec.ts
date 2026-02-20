/**
 * @file src/application/usecases/__tests__/AuthenticationUseCase.spec.ts
 * @description Unit tests for AuthenticationUseCase
 * This demonstrates how to structure tests following the project patterns
 */

import { AuthenticationUseCase } from '../AuthenticationUseCase';
import { ConflictError, AuthenticationError, ValidationError } from '@core/types';
import { passwordService } from '@infrastructure/services/PasswordService';
import { tokenService } from '@infrastructure/services/TokenService';
import type { IUserRepository } from '@domain/repositories/IUserRepository';
import type { User } from '@infrastructure/database/schema';

// Mock repository for testing
const createMockUserRepository = (): IUserRepository => ({
  findById: jest.fn(),
  findByEmail: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findAll: jest.fn(),
  exists: jest.fn(),
});

const mockUser: User = {
  id: '1',
  email: 'test@example.com',
  password: 'hashedPassword',
  firstName: 'Test',
  lastName: 'User',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('AuthenticationUseCase', () => {
  let useCase: AuthenticationUseCase;
  let mockRepository: IUserRepository;

  beforeEach(() => {
    mockRepository = createMockUserRepository();
    useCase = new AuthenticationUseCase(mockRepository);
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const request = {
        email: 'newuser@example.com',
        password: 'SecurePassword123',
        passwordConfirmation: 'SecurePassword123',
        firstName: 'John',
        lastName: 'Doe',
      };

      (mockRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      (mockRepository.create as jest.Mock).mockResolvedValue(mockUser);

      const result = await useCase.register(request);

      expect(result.user.email).toBe(mockUser.email);
      expect(result.tokens.accessToken).toBeDefined();
      expect(result.tokens.refreshToken).toBeDefined();
    });

    it('should throw ConflictError if email already exists', async () => {
      const request = {
        email: 'existing@example.com',
        password: 'SecurePassword123',
        passwordConfirmation: 'SecurePassword123',
      };

      (mockRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);

      await expect(useCase.register(request)).rejects.toThrow(ConflictError);
    });

    it('should throw ValidationError for invalid email', async () => {
      const request = {
        email: 'invalid-email',
        password: 'SecurePassword123',
        passwordConfirmation: 'SecurePassword123',
      };

      await expect(useCase.register(request)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if passwords do not match', async () => {
      const request = {
        email: 'user@example.com',
        password: 'SecurePassword123',
        passwordConfirmation: 'DifferentPassword123',
      };

      await expect(useCase.register(request)).rejects.toThrow(ValidationError);
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const request = {
        email: 'test@example.com',
        password: 'SecurePassword123',
      };

      (mockRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      jest.spyOn(passwordService, 'comparePassword').mockResolvedValue(true);

      const result = await useCase.login(request);

      expect(result.user.email).toBe(mockUser.email);
      expect(result.tokens.accessToken).toBeDefined();
      expect(result.tokens.refreshToken).toBeDefined();
    });

    it('should throw AuthenticationError for invalid credentials', async () => {
      const request = {
        email: 'test@example.com',
        password: 'WrongPassword',
      };

      (mockRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      jest.spyOn(passwordService, 'comparePassword').mockResolvedValue(false);

      await expect(useCase.login(request)).rejects.toThrow(AuthenticationError);
    });

    it('should throw AuthenticationError if user not found', async () => {
      const request = {
        email: 'nonexistent@example.com',
        password: 'SecurePassword123',
      };

      (mockRepository.findByEmail as jest.Mock).mockResolvedValue(null);

      await expect(useCase.login(request)).rejects.toThrow(AuthenticationError);
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      const refreshToken = tokenService.generateRefreshToken('1', 'test@example.com');

      (mockRepository.findById as jest.Mock).mockResolvedValue(mockUser);

      const result = await useCase.refreshToken(refreshToken);

      expect(result.tokens.accessToken).toBeDefined();
      expect(result.tokens.refreshToken).toBeDefined();
    });

    it('should throw AuthenticationError if user not found', async () => {
      const refreshToken = tokenService.generateRefreshToken('999', 'test@example.com');

      (mockRepository.findById as jest.Mock).mockResolvedValue(null);

      await expect(useCase.refreshToken(refreshToken)).rejects.toThrow(AuthenticationError);
    });
  });

  describe('getAuthenticatedUser', () => {
    it('should return authenticated user', async () => {
      (mockRepository.findById as jest.Mock).mockResolvedValue(mockUser);

      const result = await useCase.getAuthenticatedUser('1');

      expect(result.email).toBe(mockUser.email);
      expect(result.id).toBe(mockUser.id);
    });

    it('should throw AuthenticationError if user not found', async () => {
      (mockRepository.findById as jest.Mock).mockResolvedValue(null);

      await expect(useCase.getAuthenticatedUser('999')).rejects.toThrow(AuthenticationError);
    });
  });
});
