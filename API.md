# API Documentation

## Authentication Endpoints

### Register

Creates a new user account.

**Endpoint:** `POST /api/auth/register`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "passwordConfirmation": "SecurePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Validation Rules:**
- Email: Valid email format required
- Password: Minimum 8 characters
- Password Confirmation: Must match password
- FirstName (optional)
- LastName (optional)

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

**Error Responses:**
```json
// 400 Validation Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format"
  },
  "timestamp": "2024-01-01T12:00:00Z"
}

// 409 Conflict Error
{
  "success": false,
  "error": {
    "code": "CONFLICT",
    "message": "Email already registered"
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

**Cookies Set:**
- `accessToken`: HTTP-only cookie (15 minutes expiration)
- `refreshToken`: HTTP-only cookie (7 days expiration)

---

### Login

Authenticates user with email and password.

**Endpoint:** `POST /api/auth/login`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

**Error Responses:**
```json
// 401 Unauthorized
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "Invalid email or password"
  },
  "timestamp": "2024-01-01T12:00:00Z"
}

// 401 User Inactive
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "User account is inactive"
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

---

### Refresh Token

Generates new access and refresh tokens.

**Endpoint:** `POST /api/auth/refresh`

**Headers:**
```
Cookie: refreshToken=<token>
```

**Request Body:** (empty)

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

**Error Responses:**
```json
// 401 Missing Refresh Token
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "Refresh token not found"
  },
  "timestamp": "2024-01-01T12:00:00Z"
}

// 401 Invalid/Expired Token
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "Invalid refresh token"
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

---

### Get Current User

Retrieves authenticated user information.

**Endpoint:** `GET /api/auth/me`

**Headers:**
```
Authorization: Bearer <accessToken>
```

OR

```
Cookie: accessToken=<token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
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

**Error Responses:**
```json
// 401 Unauthorized
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "No authentication token provided"
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

---

### Logout

Clears authentication cookies and logs out user.

**Endpoint:** `POST /api/auth/logout`

**Headers:**
```
Cookie: accessToken=<token>; refreshToken=<token>
```

**Request Body:** (empty)

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

---

## Health Check Endpoints

### Health Status

**Endpoint:** `GET /health`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "application": "CleanBackendTemplate",
    "environment": "development",
    "timestamp": "2024-01-01T12:00:00Z"
  }
}
```

---

### Readiness Check

**Endpoint:** `GET /health/ready`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "status": "ready",
    "timestamp": "2024-01-01T12:00:00Z"
  }
}
```

---

## Authentication Methods

### Authorization Header

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <accessToken>"
```

### HTTP-only Cookies (Automatic)

When you register or login, cookies are automatically set:
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Cookie: accessToken=<token>"
```

---

## Common HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request succeeded |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 500 | Internal Server Error |

---

## Token Lifecycle

1. **User registers/logs in** → Receives access token (15 min) + refresh token (7 days)
2. **Access token expires** → Use refresh token to get new tokens
3. **Refresh token expires** → User must login again
4. **Logout** → Clear tokens/cookies

---

## Security Headers

All responses include:
- `X-Content-Type-Options: nosniff`
- Cookies with `HttpOnly`, `Secure` (production), `SameSite` flags

---

## Example cURL Requests

### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123",
    "passwordConfirmation": "SecurePassword123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123"
  }' \
  -c cookies.txt
```

### Get Current User (using saved cookies)
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -b cookies.txt
```

### Refresh Token
```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -b cookies.txt
```

### Logout
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -b cookies.txt
```
