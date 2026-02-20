# JWT Authentication Implementation

## Overview
Complete JWT-based authentication system for LearnSync with secure password hashing and token-based authorization.

## Features

✅ **User Registration**
- Hash passwords with bcryptjs (10 salt rounds)
- Email uniqueness validation
- Input validation (name, email, password)
- Error handling for duplicates

✅ **User Login**
- Email & password verification
- Secure password comparison
- JWT token generation (7-day expiration)
- Proper error messages (no user enumeration)

✅ **JWT Middleware**
- Token extraction from Authorization header
- Token verification and validation
- Automatic userId injection to requests
- Error handling (expired, invalid tokens)

✅ **Password Security**
- Bcryptjs hashing with salt rounds
- Never store plain passwords
- Remove passwordHash from JSON responses
- Constant-time comparison

## API Endpoints

### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure123"
}

Response (201):
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Login User
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "secure123"
}

Response (200):
{
  "success": true,
  "message": "Login successful",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Get User Profile (Protected)
```
GET /api/auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

Response (200):
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2026-02-20T10:00:00Z",
    "updatedAt": "2026-02-20T10:00:00Z"
  }
}
```

## Using the Auth Middleware

### Protect Routes
```javascript
const { verifyToken } = require('./src/middleware/authMiddleware');

// Protected route example
router.get('/protected', verifyToken, (req, res) => {
  // req.userId contains the user ID
  console.log('User ID:', req.userId);
  res.json({ data: 'Only authenticated users can access this' });
});
```

### Access User from Request
```javascript
// In any protected route
router.get('/protected', verifyToken, async (req, res) => {
  const userId = req.userId;  // From middleware
  const user = await User.findById(userId);
  res.json(user);
});
```

## Environment Variables
```
JWT_SECRET=your_jwt_secret_key_here_change_in_production
PORT=5000
MONGODB_URI=mongodb://localhost:27017/learnsync
NODE_ENV=development
```

## User Model Schema

| Field | Type | Description |
|-------|------|-------------|
| name | String | User's full name (2-100 chars) |
| email | String | Unique email address |
| passwordHash | String | Bcryptjs hashed password |
| createdAt | Date | Registration timestamp |
| updatedAt | Date | Last update timestamp |

## Error Responses

### Invalid Credentials
```
Status: 401
{
  "success": false,
  "error": "Invalid email or password"
}
```

### Missing Authorization
```
Status: 401
{
  "success": false,
  "error": "No token provided"
}
```

### Token Expired
```
Status: 401
{
  "success": false,
  "error": "Token has expired"
}
```

### Email Already Registered
```
Status: 409
{
  "success": false,
  "error": "Email already registered"
}
```

## Security Best Practices

1. ✅ Passwords hashed with bcryptjs (10 rounds)
2. ✅ JWT secret stored in environment variables
3. ✅ Tokens have 7-day expiration
4. ✅ Protection against user enumeration (generic error messages)
5. ✅ CORS enabled for secure cross-origin requests
6. ✅ passwordHash excluded from JSON responses
7. ✅ Email validation and uniqueness checks
8. ✅ Input validation on all endpoints

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Profile (with token)
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Files Created

- `src/models/User.js` - User schema with password hashing
- `src/controllers/authController.js` - Register, login, profile logic
- `src/middleware/authMiddleware.js` - JWT verification middleware
- `src/routes/auth.js` - Authentication routes
