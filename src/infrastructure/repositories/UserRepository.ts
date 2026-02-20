/**
 * @file infrastructure/repositories/UserRepository.ts
 * @description User repository implementation with Drizzle ORM
 */

import { eq } from 'drizzle-orm';
import { getDatabase } from '@infrastructure/database/connection';
import { users } from '@infrastructure/database/schema';
import type { User, NewUser } from '@infrastructure/database/schema';
import type { IUserRepository } from '@domain/repositories/IUserRepository';
import { createLogger } from '../logger/LoggerFactory';

const logger = createLogger('UserRepository');

export class UserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    try {
      const db = getDatabase();
      const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
      return result[0] || null;
    } catch (error) {
      logger.error('Error finding user by ID', error as Error);
      throw error;
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      const db = getDatabase();
      const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
      return result[0] || null;
    } catch (error) {
      logger.error('Error finding user by email', error as Error);
      throw error;
    }
  }

  async create(user: NewUser): Promise<User> {
    try {
      const db = getDatabase();
      const result = await db.insert(users).values(user).returning();
      return result[0];
    } catch (error) {
      logger.error('Error creating user', error as Error);
      throw error;
    }
  }

  async update(id: string, data: Partial<NewUser>): Promise<User | null> {
    try {
      const db = getDatabase();
      const result = await db
        .update(users)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();
      return result[0] || null;
    } catch (error) {
      logger.error('Error updating user', error as Error);
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const db = getDatabase();
      const result = await db.delete(users).where(eq(users.id, id)).returning({ id: users.id });;
      return result.length > 0;
    } catch (error) {
      logger.error('Error deleting user', error as Error);
      throw error;
    }
  }

  async findAll(limit: number, offset: number): Promise<{ users: User[]; total: number }> {
    try {
      const db = getDatabase();
      const result = await db.select().from(users).limit(limit).offset(offset);
      const countResult = await db.select({ count: users.id }).from(users);
      const total = countResult.length;

      return {
        users: result,
        total,
      };
    } catch (error) {
      logger.error('Error finding all users', error as Error);
      throw error;
    }
  }

  async exists(id: string): Promise<boolean> {
    try {
      const db = getDatabase();
      const result = await db.select({ id: users.id }).from(users).where(eq(users.id, id)).limit(1);
      return result.length > 0;
    } catch (error) {
      logger.error('Error checking user existence', error as Error);
      throw error;
    }
  }
}
