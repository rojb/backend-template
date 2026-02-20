# Clean Architecture Backend Template

A production-ready Node.js backend template built with **TypeScript**, **Express**, **Clean Architecture**, **Drizzle ORM**, and **PostgreSQL**. Includes secure JWT authentication with HTTP-only cookies.

## 🏗️ Architecture Overview

This project follows **Clean Architecture** principles with clear separation of concerns:

```
src/
├── core/                      # Core utilities (config, types, constants)
│   ├── config.ts             # Environment configuration
│   └── types.ts              # Type definitions and custom errors
├── domain/                    # Business entities and repository interfaces
│   └── repositories/         # Repository interfaces (contracts)
├── application/              # Use cases and business logic
│   └── usecases/            # Core business logic
├── infrastructure/           # Implementation details
│   ├── database/            # Database setup and migrations
│   ├── repositories/        # Repository implementations
│   └── services/            # External services (JWT, password hashing)
├── presentation/            # HTTP controllers and routes
│   ├── controllers/         # Request handlers
│   ├── middleware/          # Express middleware
│   ├── routes/             # Route definitions
│   └── app.ts              # Express app factory
└── shared/                  # Shared utilities (logger, helpers)
```

### Key Principles

- **Dependency Inversion**: Use interfaces (IUserRepository) that are implemented in infrastructure layer
- **Single Responsibility**: Each class has one reason to change
- **Testability**: Easy to test business logic by mocking dependencies
- **Extensibility**: Add new features without modifying existing code

## 🚀 Features

- ✅ **JWT Authentication** with access & refresh tokens
- ✅ **HTTP-only Cookies** for secure token storage
- ✅ **Password Hashing** with bcryptjs (12 salt rounds)
- ✅ **PostgreSQL** with Drizzle ORM
- ✅ **Type-safe** database queries
- ✅ **Centralized Error Handling**
- ✅ **Request Logging**
- ✅ **Environment Configuration**
- ✅ **Graceful Shutdown**
- ✅ **Production-ready** structure

## 📋 Prerequisites

- Node.js 24+ 
- PostgreSQL 15+
- npm or yarn

## 🔧 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd clean-backend-template
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/my_db
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
JWT_EXPIRATION=7d
JWT_REFRESH_SECRET=your_super_secret_refresh_key_min_32_chars
JWT_REFRESH_EXPIRATION=30d
COOKIE_SECURE=false          # Set to true in production with HTTPS
COOKIE_HTTP_ONLY=true
COOKIE_SAME_SITE=strict
```

4. **Create database**
```bash
createdb my_db
```

5. **Generate and run migrations**
```bash
npm run db:generate
npm run db:migrate
```

## 🏃 Running the Application

### Development
```bash
npm run dev
```
The server will start on `http://localhost:3000`

### Production Build
```bash
npm run build
npm start
```

### Check TypeScript
```bash
npm run typecheck
```

### Linting
```bash
npm run lint
```

## 🗄️ Database Management

### Generate migrations
```bash
npm run db:generate
```

### Run migrations
```bash
npm run db:migrate
```

### Open Drizzle Studio (UI for database)
```bash
npm run db:studio
```

## 🔐 Authentication API

### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "passwordConfirmation": "SecurePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "tokens": {
      "accessToken": "eyJhbGc...",
      "refreshToken": "eyJhbGc..."
    }
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "tokens": { ... }
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

### Refresh Token
```http
POST /api/auth/refresh
Cookie: refreshToken=eyJhbGc...
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "tokens": {
      "accessToken": "eyJhbGc...",
      "refreshToken": "eyJhbGc..."
    }
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <accessToken>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "isActive": true,
    "createdAt": "2024-01-01T12:00:00Z",
    "updatedAt": "2024-01-01T12:00:00Z"
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

### Logout
```http
POST /api/auth/logout
Cookie: accessToken=eyJhbGc...; refreshToken=eyJhbGc...
```

## 🛡️ Security Features

### JWT Token Strategy
- **Access Token**: Short-lived (15 minutes), used for API requests
- **Refresh Token**: Long-lived (7 days), used to obtain new access tokens
- **Token Validation**: Verified using HS256 algorithm with secrets

### Cookie Security
- **HTTP-only**: Prevents XSS attacks by making cookies inaccessible to JavaScript
- **Secure Flag**: Sent only over HTTPS in production
- **SameSite**: Prevents CSRF attacks (strict mode by default)

### Password Security
- **Bcryptjs**: 12-round hashing for strong password protection
- **Minimum Length**: 8 characters enforced
- **No Plain Text**: Passwords never stored or logged

## 🧪 Testing

```bash
npm run test
npm run test:watch
npm run test:coverage
```

## 📦 Adding New Features

### Example: Create a User Management Use Case

1. **Create Repository Interface** (if needed)
```typescript
// src/domain/repositories/IUserRepository.ts
export interface IUserRepository {
  // ... already exists
}
```

2. **Create Use Case**
```typescript
// src/application/usecases/UserManagementUseCase.ts
export class UserManagementUseCase {
  constructor(private userRepository: IUserRepository) {}
  
  async updateUser(id: string, data: UpdateUserRequest): Promise<User> {
    // Business logic
  }
}
```

3. **Create Controller**
```typescript
// src/presentation/controllers/UserController.ts
export class UserController {
  async updateUser(req: Request, res: Response): Promise<void> {
    // Handle HTTP request
  }
}
```

4. **Create Routes**
```typescript
// src/presentation/routes/userRoutes.ts
router.put('/users/:id', authenticateRequest, requireAuth, (req, res, next) => {
  userController.updateUser(req, res).catch(next);
});
```

5. **Register Routes in App**
```typescript
// src/presentation/app.ts
app.use('/api/users', userRoutes);
```

## 🗂️ Project Structure Benefits

- **Scalability**: Easy to add new features without touching existing code
- **Testability**: Mock repositories in unit tests
- **Maintainability**: Clear separation of concerns
- **Flexibility**: Swap implementations (database, auth method) without breaking business logic
- **Team Collaboration**: Clear structure helps new developers understand codebase

## 🚨 Error Handling

The application uses custom error classes:

```typescript
throw new ValidationError('Invalid input');      // 400
throw new AuthenticationError('Invalid token');  // 401
throw new AuthorizationError('No permission');   // 403
throw new NotFoundError('User');                 // 404
throw new ConflictError('Email already exists'); // 409
throw new InternalServerError('Database error'); // 500
```

All errors are centrally handled and return consistent JSON responses.

## 📊 Health Checks

```http
GET /health
GET /health/ready
```

## 🔄 Database Schema Extension

To add new tables:

1. **Update schema**
```typescript
// src/infrastructure/database/schema.ts
export const posts = pgTable('posts', {
  id: uuid('id').primaryKey().defaultRandom(),
  // ... columns
});
```

2. **Generate migration**
```bash
npm run db:generate
```

3. **Run migration**
```bash
npm run db:migrate
```

## 📝 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3000 | Server port |
| NODE_ENV | development | Environment (development/production) |
| DATABASE_URL | - | PostgreSQL connection string |
| JWT_SECRET | - | Access token secret (min 32 chars) |
| JWT_EXPIRATION | 7d | Access token expiration |
| JWT_REFRESH_SECRET | - | Refresh token secret (min 32 chars) |
| JWT_REFRESH_EXPIRATION | 30d | Refresh token expiration |
| COOKIE_SECURE | false | HTTPS only cookies |
| COOKIE_HTTP_ONLY | true | Disable JavaScript access to cookies |
| COOKIE_SAME_SITE | strict | CSRF protection level |
| LOG_LEVEL | info | Logging level (error/warn/info/debug) |

## 🤝 Contributing

1. Follow the Clean Architecture structure
2. Write unit tests for use cases
3. Use TypeScript strict mode
4. Keep controllers thin (logic in use cases)
5. Use dependency injection

## 📄 License

ISC

## 🆘 Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists

### JWT Token Invalid
- Verify JWT_SECRET and JWT_REFRESH_SECRET are set
- Check token expiration
- Ensure token hasn't been tampered with

### CORS Issues
- Configure CORS in `src/presentation/app.ts` if needed
- Check cookie domain settings

## 📚 Resources

- [Express.js Documentation](https://expressjs.com/)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [OWASP Security](https://owasp.org/)

---

**Happy coding! 🚀**
