/**
 * @file application/usecases/UserManagementUseCase.ts
 * @description Example use case for managing users
 * This is a template showing how to create new use cases following Clean Architecture
 */

import { IUserRepository } from '@domain/repositories/IUserRepository';
import { UserRepository } from '@infrastructure/repositories/UserRepository';
import { NotFoundError, PaginatedResponse, PaginationMeta } from '@core/types';
import type { User } from '@infrastructure/database/schema';
import { createLogger } from '@/infrastructure/logger/LoggerFactory';

const logger = createLogger('UserManagementUseCase');

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
}

export class UserManagementUseCase {
  private userRepository: IUserRepository;

  constructor(userRepository?: IUserRepository) {
    this.userRepository = userRepository || new UserRepository();
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<User> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new NotFoundError('User');
      }
      return user;
    } catch (error) {
      logger.error('Error getting user by ID', error as Error);
      throw error;
    }
  }

  /**
   * Update user
   */
  async updateUser(id: string, request: UpdateUserRequest): Promise<User> {
    try {
      const exists = await this.userRepository.exists(id);
      if (!exists) {
        throw new NotFoundError('User');
      }

      const updated = await this.userRepository.update(id, {
        firstName: request.firstName,
        lastName: request.lastName,
        isActive: request.isActive,
      });

      if (!updated) {
        throw new NotFoundError('User');
      }

      logger.info('User updated successfully', { userId: id });
      return updated;
    } catch (error) {
      logger.error('Error updating user', error as Error);
      throw error;
    }
  }

  /**
   * Get all users with pagination
   */
  async getAllUsers(page: number = 1, limit: number = 10): Promise<PaginatedResponse<User>> {
    try {
      const offset = (page - 1) * limit;
      const { users, total } = await this.userRepository.findAll(limit, offset);

      const meta: PaginationMeta = {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      };

      logger.debug('Users fetched', { page, limit, total });

      return {
        items: users,
        meta,
      };
    } catch (error) {
      logger.error('Error fetching all users', error as Error);
      throw error;
    }
  }

  /**
   * Delete user
   */
  async deleteUser(id: string): Promise<void> {
    try {
      const exists = await this.userRepository.exists(id);
      if (!exists) {
        throw new NotFoundError('User');
      }

      await this.userRepository.delete(id);
      logger.info('User deleted successfully', { userId: id });
    } catch (error) {
      logger.error('Error deleting user', error as Error);
      throw error;
    }
  }
}

export const userManagementUseCase = new UserManagementUseCase();
