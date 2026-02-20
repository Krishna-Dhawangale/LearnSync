# Client-Side JWT Authentication

## Overview
Complete client-side authentication implementation for React with JWT token management and protected routes.

## Features

✅ **Auth Service** (`authService.js`)
- Register new users
- Login with email/password
- Fetch user profile
- Logout functionality
- Automatic token management via localStorage
- Automatic token injection to API requests
- Auto-logout on token expiration (401)

✅ **Auth Context** (`context/AuthContext.js`)
- Global authentication state
- User data persistence
- Login/logout state management
- Loading state for initial auth check

✅ **useAuth Hook** (`hooks/useAuth.js`)
- Easy access to auth state in components
- Consistent auth context usage

✅ **Protected Routes** (`components/ProtectedRoute.jsx`)
- Route protection for authenticated users
- Auto-redirect to login
- Loading state handling

✅ **Login & Register Pages**
- Form validation
- Error handling
- Redirect after success
- Links between pages

## Setup

### 1. Update App.js
```jsx
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
```

## Usage Examples

### Using useAuth Hook
```jsx
import { useAuth } from '../hooks/useAuth';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();

  return (
    <div>
      {isAuthenticated && <p>Welcome, {user.name}!</p>}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Making Authenticated API Calls
```jsx
import { apiCall } from '../services/authService';

// GET request (token auto-injected)
const data = await apiCall('GET', '/dashboard');

// POST request (token auto-injected)
const result = await apiCall('POST', '/sessions', {
  subjectId: '123',
  duration: 60,
});
```

### Using Auth Service Directly
```jsx
import { login, register, logout, getProfile } from '../services/authService';

// Register
const user = await register('John', 'john@example.com', 'password123');

// Login
const user = await login('john@example.com', 'password123');

// Get Profile
const profile = await getProfile();

// Logout
logout();
```

## Files Created

| File | Purpose |
|------|---------|
| `services/authService.js` | API calls for auth (register, login, profile) |
| `context/AuthContext.js` | Global auth state provider |
| `hooks/useAuth.js` | Hook to use auth context |
| `pages/LoginPage.jsx` | Login form component |
| `pages/RegisterPage.jsx` | Registration form component |
| `components/ProtectedRoute.jsx` | Protected route wrapper |

## Token Management

### Tokens are stored in localStorage with keys:
- `authToken` - JWT token for API requests
- `user` - User object (name, email, userId)

### Auto-injection
All API requests via `authService` automatically include the token:
```
Authorization: Bearer <token>
```

### Auto-logout
If server returns 401 (token expired/invalid):
1. Clears localStorage
2. Redirects to login page
3. User must login again

## Environment Variables

Add to `.env` in the client folder:
```
REACT_APP_API_URL=http://localhost:5000/api
```

Or use the default: `http://localhost:5000/api`

## API Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | /api/auth/register | No | Register new user |
| POST | /api/auth/login | No | Login user |
| GET | /api/auth/me | Yes | Get user profile |

## Example: Complete Login Flow

```jsx
import { useNavigate } from 'react-router-dom';
import { login } from '../services/authService';
import { useAuth } from '../hooks/useAuth';

function LoginComponent() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();

  const handleLogin = async (email, password) => {
    try {
      // Call backend login API
      const userData = await login(email, password);
      
      // Update auth context
      authLogin(userData);
      
      // Token is automatically stored in localStorage
      // All future API calls include the token
      
      // Redirect to dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <form onSubmit={() => handleLogin('test@example.com', 'password')}>
      {/* Form inputs */}
    </form>
  );
}
```

## Common Patterns

### Check if user is logged in
```jsx
const { isAuthenticated } = useAuth();

if (isAuthenticated) {
  // User is logged in
}
```

### Get current user
```jsx
const { user } = useAuth();
console.log(user.name, user.email, user.userId);
```

### Protect a route
```jsx
<Route
  path="/protected"
  element={
    <ProtectedRoute>
      <ProtectedComponent />
    </ProtectedRoute>
  }
/>
```

### Logout
```jsx
const { logout } = useAuth();

const handleLogout = () => {
  logout();
  navigate('/login');
};
```
