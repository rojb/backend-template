# Quick Start Guide 🚀

## 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/clean_backend_db
JWT_SECRET=your_super_secret_key_at_least_32_chars_long
JWT_REFRESH_SECRET=another_super_secret_key_at_least_32_chars_long
```

### 3. Database Setup
```bash
# Create database
createdb clean_backend_db

# Generate and run migrations
npm run db:generate
npm run db:migrate
```

### 4. Start Development Server
```bash
npm run dev
```

Server will be running at `http://localhost:3000` ✅

---

## Using Docker (Optional)

```bash
docker-compose up
```

Automatically starts PostgreSQL + Application

---

## Testing Authentication

### 1. Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePassword123",
    "passwordConfirmation": "SecurePassword123"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "test@example.com",
    "password": "SecurePassword123"
  }'
```

### 3. Get Current User
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -b cookies.txt
```

### 4. Logout
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -b cookies.txt
```

---

## Useful Commands

```bash
# Development
npm run dev                 # Start dev server with hot reload
npm run typecheck          # Check TypeScript errors
npm run lint               # Run ESLint

# Testing
npm run test               # Run all tests
npm run test:watch        # Run tests in watch mode
npm run test:coverage     # Generate coverage report

# Database
npm run db:generate       # Generate migrations from schema
npm run db:migrate        # Run migrations
npm run db:studio         # Open Drizzle Studio UI

# Production
npm run build             # Build for production
npm start                 # Run production build
```

---

## Project Structure Overview

```
src/
├── core/           # Config, types, errors
├── domain/         # Repository interfaces
├── application/    # Use cases (business logic)
├── infrastructure/ # Database, services, repos
├── presentation/   # Controllers, routes, middleware
└── shared/        # Logger, utilities
```

**Key Principle:** Each layer has one responsibility and depends on interfaces, not implementations.

---

## Adding a New Feature

1. **Create repository interface** in `src/domain/repositories/`
2. **Add schema** in `src/infrastructure/database/schema.ts`
3. **Generate migration**: `npm run db:generate && npm run db:migrate`
4. **Implement repository** in `src/infrastructure/repositories/`
5. **Create use case** in `src/application/usecases/`
6. **Create controller** in `src/presentation/controllers/`
7. **Create routes** in `src/presentation/routes/`
8. **Register routes** in `src/presentation/app.ts`

See `CONTRIBUTING.md` for detailed example! 📖

---

## Security Features ✅

- ✅ JWT tokens (access + refresh)
- ✅ HTTP-only cookies
- ✅ Password hashing (bcryptjs)
- ✅ CSRF protection (SameSite cookies)
- ✅ XSS protection (HTTP-only + no eval)
- ✅ Input validation
- ✅ Error handling (no stack traces exposed)

---

## Environment Variables Cheatsheet

| Variable | Purpose | Min Length |
|----------|---------|-----------|
| JWT_SECRET | Access token signing | 32 chars (prod) |
| JWT_REFRESH_SECRET | Refresh token signing | 32 chars (prod) |
| DATABASE_URL | PostgreSQL connection | - |
| COOKIE_SECURE | HTTPS only | true (prod) |
| NODE_ENV | Environment | development/production |

---

## Troubleshooting

**Port 3000 already in use:**
```bash
# Use different port
PORT=3001 npm run dev
```

**Database connection error:**
```bash
# Verify PostgreSQL is running
psql -U postgres

# Check DATABASE_URL in .env
```

**JWT errors:**
```bash
# Regenerate .env with new secrets
# Make sure they are 32+ characters in production
```

---

## Next Steps

1. ✅ Run the server
2. 📚 Read `API.md` for endpoint documentation
3. 🏗️ Read `CONTRIBUTING.md` for architecture details
4. 🧪 Write tests for your features
5. 🚀 Deploy!

---

## Need Help?

- **API Endpoints** → See `API.md`
- **Architecture** → See `CONTRIBUTING.md`
- **Database** → See `README.md` Database section
- **Dependencies** → Check `package.json`

---

**Happy Coding! 💻**
