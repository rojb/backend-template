# Contributing Guide

## Project Structure Overview

This project follows **Clean Architecture** principles to ensure maintainability, scalability, and testability.

## Architecture Layers

### 1. **Core Layer** (`src/core/`)
- **Responsibility**: Framework-agnostic core utilities
- **Contains**: 
  - `config.ts`: Environment configuration
  - `types.ts`: Type definitions, custom errors, interfaces

**Rules:**
- No dependencies on external layers
- Pure TypeScript/JavaScript
- Reusable across projects

### 2. **Domain Layer** (`src/domain/`)
- **Responsibility**: Business entities and repository contracts
- **Contains**:
  - `repositories/`: Repository interfaces (contracts)
  - Business rules and entities

**Rules:**
- Defines what repositories CAN do (interfaces)
- No implementation details
- No dependency on infrastructure

### 3. **Application Layer** (`src/application/`)
- **Responsibility**: Business logic (Use Cases)
- **Contains**:
  - `usecases/`: Core business logic orchestration

**Rules:**
- Use cases orchestrate repositories
- Contains business rules
- No HTTP or database details
- Inject repositories via constructor

### 4. **Infrastructure Layer** (`src/infrastructure/`)
- **Responsibility**: Implementation details
- **Contains**:
  - `database/`: Database setup, schema, migrations
  - `repositories/`: Repository implementations
  - `services/`: External services (JWT, password hashing)

**Rules:**
- Implements domain interfaces
- Handles all external details
- Can be replaced/mocked easily

### 5. **Presentation Layer** (`src/presentation/`)
- **Responsibility**: HTTP handling
- **Contains**:
  - `controllers/`: Request handlers
  - `routes/`: Route definitions
  - `middleware/`: Express middleware
  - `app.ts`: Express setup

**Rules:**
- Thin controllers (logic in use cases)
- Handle HTTP concerns only
- Call use cases to process requests

### 6. **Shared Layer** (`src/shared/`)
- **Responsibility**: Shared utilities
- **Contains**:
  - `logger.ts`: Logging utility

**Rules:**
- Used across all layers
- Framework-agnostic when possible

## Adding a New Feature

### Example: Create a Product Management System

#### Step 1: Define Domain Entities & Repository Interface

```typescript
// src/domain/repositories/IProductRepository.ts
import type { Product, NewProduct } from '@infrastructure/database/schema';

export interface IProductRepository {
  findById(id: string): Promise<Product | null>;
  findByName(name: string): Promise<Product | null>;
  create(product: NewProduct): Promise<Product>;
  update(id: string, data: Partial<NewProduct>): Promise<Product | null>;
  delete(id: string): Promise<boolean>;
  findAll(limit: number, offset: number): Promise<{ items: Product[]; total: number }>;
}
```

#### Step 2: Update Database Schema

```typescript
// src/infrastructure/database/schema.ts
import { pgTable, text, uuid, timestamp, numeric } from 'drizzle-orm/pg-core';

export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  userId: uuid('user_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
```

#### Step 3: Generate and Run Migrations

```bash
npm run db:generate
npm run db:migrate
```

#### Step 4: Implement Repository

```typescript
// src/infrastructure/repositories/ProductRepository.ts
import { eq } from 'drizzle-orm';
import { getDatabase } from '@infrastructure/database/connection';
import { products } from '@infrastructure/database/schema';
import type { Product, NewProduct } from '@infrastructure/database/schema';
import type { IProductRepository } from '@domain/repositories/IProductRepository';

export class ProductRepository implements IProductRepository {
  async findById(id: string): Promise<Product | null> {
    const db = getDatabase();
    const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return result[0] || null;
  }

  async findByName(name: string): Promise<Product | null> {
    const db = getDatabase();
    const result = await db.select().from(products).where(eq(products.name, name)).limit(1);
    return result[0] || null;
  }

  async create(product: NewProduct): Promise<Product> {
    const db = getDatabase();
    const result = await db.insert(products).values(product).returning();
    return result[0];
  }

  async update(id: string, data: Partial<NewProduct>): Promise<Product | null> {
    const db = getDatabase();
    const result = await db
      .update(products)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return result[0] || null;
  }

  async delete(id: string): Promise<boolean> {
    const db = getDatabase();
    const result = await db.delete(products).where(eq(products.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async findAll(limit: number, offset: number): Promise<{ items: Product[]; total: number }> {
    const db = getDatabase();
    const items = await db.select().from(products).limit(limit).offset(offset);
    const countResult = await db.select({ count: products.id }).from(products);
    return { items, total: countResult.length };
  }
}
```

#### Step 5: Create Use Case

```typescript
// src/application/usecases/ProductManagementUseCase.ts
import { IProductRepository } from '@domain/repositories/IProductRepository';
import { ProductRepository } from '@infrastructure/repositories/ProductRepository';
import { NotFoundError, ValidationError, AuthenticatedUser } from '@core/types';
import type { Product, NewProduct } from '@infrastructure/database/schema';

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
}

export class ProductManagementUseCase {
  constructor(private productRepository: IProductRepository = new ProductRepository()) {}

  async createProduct(request: CreateProductRequest, user: AuthenticatedUser): Promise<Product> {
    this.validateProductRequest(request);

    const product = await this.productRepository.create({
      name: request.name,
      description: request.description,
      price: request.price.toString(),
      userId: user.id,
    });

    return product;
  }

  async getProduct(id: string): Promise<Product> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product');
    }
    return product;
  }

  private validateProductRequest(request: CreateProductRequest): void {
    if (!request.name || request.name.trim().length === 0) {
      throw new ValidationError('Product name is required');
    }

    if (request.price <= 0) {
      throw new ValidationError('Price must be greater than 0');
    }
  }
}
```

#### Step 6: Create Controller

```typescript
// src/presentation/controllers/ProductController.ts
import { Request, Response } from 'express';
import { productManagementUseCase } from '@application/usecases/ProductManagementUseCase';
import type { CreateProductRequest } from '@application/usecases/ProductManagementUseCase';

export class ProductController {
  async createProduct(req: Request, res: Response): Promise<void> {
    const { name, description, price } = req.body;

    const request: CreateProductRequest = { name, description, price };
    const result = await productManagementUseCase.createProduct(request, req.user!);

    res.status(201).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  }

  async getProduct(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const result = await productManagementUseCase.getProduct(id);

    res.status(200).json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  }
}

export const productController = new ProductController();
```

#### Step 7: Create Routes

```typescript
// src/presentation/routes/productRoutes.ts
import { Router } from 'express';
import { productController } from '@presentation/controllers/ProductController';
import { authenticateRequest, requireAuth } from '@presentation/middleware/AuthenticationMiddleware';

const router = Router();

router.post('/', authenticateRequest, requireAuth, (req, res, next) => {
  productController.createProduct(req, res).catch(next);
});

router.get('/:id', (req, res, next) => {
  productController.getProduct(req, res).catch(next);
});

export default router;
```

#### Step 8: Register Routes in App

```typescript
// src/presentation/app.ts
import productRoutes from '@presentation/routes/productRoutes';

app.use('/api/products', productRoutes);
```

#### Step 9: Write Tests

```typescript
// src/application/usecases/__tests__/ProductManagementUseCase.spec.ts
import { ProductManagementUseCase } from '../ProductManagementUseCase';
import { ValidationError, NotFoundError } from '@core/types';
import type { IProductRepository } from '@domain/repositories/IProductRepository';

const mockRepository: IProductRepository = {
  findById: jest.fn(),
  findByName: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findAll: jest.fn(),
};

describe('ProductManagementUseCase', () => {
  let useCase: ProductManagementUseCase;

  beforeEach(() => {
    useCase = new ProductManagementUseCase(mockRepository);
  });

  it('should create product successfully', async () => {
    const request = { name: 'Product', price: 99.99 };
    const mockProduct = { id: '1', ...request, userId: 'user-1', description: null };

    (mockRepository.create as jest.Mock).mockResolvedValue(mockProduct);

    const result = await useCase.createProduct(request, { id: 'user-1', email: 'user@example.com' });
    expect(result.name).toBe('Product');
  });
});
```

## Code Standards

### TypeScript Strict Mode
All files must pass `tsc --noEmit` with strict mode enabled.

### Naming Conventions
- **Interfaces**: `IPascalCase` (e.g., `IUserRepository`)
- **Classes**: `PascalCase` (e.g., `UserRepository`)
- **Functions**: `camelCase` (e.g., `getUserById`)
- **Constants**: `UPPER_SNAKE_CASE` (e.g., `SALT_ROUNDS`)
- **Files**: `PascalCase.ts` for classes, `camelCase.ts` for utilities

### Error Handling
Always use custom error classes from `@core/types`:

```typescript
throw new ValidationError('Invalid input');
throw new AuthenticationError('Invalid credentials');
throw new NotFoundError('User');
throw new ConflictError('Email already exists');
```

### Logging
Use the logger utility for all logs:

```typescript
import { createLogger } from '@infrastructure/logger/LoggerFactory';

const logger = createLogger('MyService');
logger.debug('Debug message', { meta: 'data' });
logger.info('Info message');
logger.warn('Warning message');
logger.error('Error message', error);
```

### Dependency Injection
Always inject dependencies via constructor:

```typescript
export class UserManagementUseCase {
  constructor(private userRepository: IUserRepository = new UserRepository()) {}
}
```

This allows:
- Easy testing with mocks
- Flexible implementation swapping
- Clear dependencies

## Async/Await Pattern

All async operations should use async/await:

```typescript
// ✅ Correct
async getUser(id: string): Promise<User> {
  const user = await this.userRepository.findById(id);
  return user;
}

// ❌ Avoid
getUser(id: string): Promise<User> {
  return this.userRepository.findById(id);
}
```

## API Response Format

All API responses must follow this format:

```json
{
  "success": boolean,
  "data": any,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {}
  },
  "timestamp": "ISO-8601 string"
}
```

## Pull Request Process

1. Create a feature branch: `git checkout -b feature/feature-name`
2. Make changes following the architecture patterns
3. Run tests: `npm run test`
4. Run linting: `npm run lint`
5. Run type check: `npm run typecheck`
6. Commit with clear messages
7. Push and create a pull request

## Git Commit Messages

```
feat: Add user authentication feature
fix: Fix token validation bug
docs: Update API documentation
refactor: Extract common logic to shared layer
test: Add unit tests for use case
chore: Update dependencies
```

## Performance Considerations

- Use database indexes for frequently queried columns
- Implement pagination for large datasets
- Cache token validation results when possible
- Use connection pooling for database
- Monitor query performance with slow query logs

## Security Checklist

- [ ] Never log sensitive data (passwords, tokens)
- [ ] Validate all user inputs
- [ ] Use parameterized queries (Drizzle does this)
- [ ] Set secure cookie flags in production
- [ ] Hash passwords with bcryptjs
- [ ] Use HTTPS in production
- [ ] Implement rate limiting on auth endpoints
- [ ] Rotate JWT secrets regularly

## Common Mistakes to Avoid

1. **Putting business logic in controllers** → Move to use cases
2. **Directly importing repositories in controllers** → Use dependency injection
3. **Mixing concerns** → Each layer has one responsibility
4. **Not handling errors** → Use try-catch and custom errors
5. **Hardcoding values** → Use environment config
6. **Logging sensitive data** → Filter passwords, tokens
7. **Not testing** → Write unit tests for use cases

## Questions?

Refer to the README.md and API.md files for more information.
