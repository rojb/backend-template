/**
 * @file domain/repositories/IUserRepository.ts
 * @description User repository interface (dependency inversion principle)
 */

import type { User, NewUser } from '@infrastructure/database/schema';

export interface IUserRepository {
  /**
   * Find user by ID
   */
  findById(id: string): Promise<User | null>;

  /**
   * Find user by email
   */
  findByEmail(email: string): Promise<User | null>;

  /**
   * Create new user
   */
  create(user: NewUser): Promise<User>;

  /**
   * Update user
   */
  update(id: string, data: Partial<NewUser>): Promise<User | null>;

  /**
   * Delete user
   */
  delete(id: string): Promise<boolean>;

  /**
   * Find all users (with pagination)
   */
  findAll(limit: number, offset: number): Promise<{ users: User[]; total: number }>;

  /**
   * Check if user exists
   */
  exists(id: string): Promise<boolean>;
}
