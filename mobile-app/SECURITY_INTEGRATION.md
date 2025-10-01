# Mobile App Security Integration

## Overview
This document describes the Spring Security integration for the Candle System mobile app. The integration provides secure authentication, role-based access control, and session management.

## 🔐 Security Features

### 1. Authentication
- **Form-based authentication** with Spring Security backend
- **Session-based authentication** using cookies
- **Automatic session management** with logout on expiry
- **Multi-role support** (ADMIN, DRIVER, RETAIL_STORE)

### 2. Authorization
- **Role-based access control** for different user types
- **Secure API endpoints** with automatic authentication
- **Permission-based navigation** based on user roles
- **Access testing** for role validation

### 3. Security Components

#### AuthService (`services/AuthService.js`)
- Handles authentication with Spring Security backend
- Manages session cookies and user data storage
- Provides role checking and access validation
- Automatic logout on authentication failure

#### SecureApiService (`services/SecureApiService.js`)
- Makes authenticated API requests with session cookies
- Handles authentication errors automatically
- Provides role-based request filtering
- Automatic logout on session expiry

#### useAuth Hook (`hooks/useAuth.js`)
- React hook for authentication state management
- Provides login, logout, and role checking functions
- Automatic authentication status checking
- Integration with AsyncStorage for persistence

#### RoleBasedNavigation (`components/RoleBasedNavigation.js`)
- Navigation component based on user roles
- Shows different options for ADMIN, DRIVER, RETAIL_STORE
- Real-time role access testing
- Secure navigation with role validation

#### SecurityDashboard (`components/SecurityDashboard.js`)
- Comprehensive security testing interface
- Role-based access testing
- Authentication status monitoring
- Security feature demonstration

## 🚀 How to Use

### 1. Authentication Flow

```javascript
import { useAuth } from '../hooks/useAuth';

const { login, logout, isAuthenticated, user, hasRole } = useAuth();

// Login
const result = await login(username, password, userType);

// Check authentication
if (isAuthenticated) {
  // User is logged in
}

// Check role
const isAdmin = await hasRole('ADMIN');

// Logout
await logout();
```

### 2. Secure API Calls

```javascript
import secureApiService from '../services/SecureApiService';

// Make authenticated requests
const data = await secureApiService.get('/api/endpoint');

// Role-based requests
const adminData = await secureApiService.get('/admin/endpoint', null, {}, 'ADMIN');
```

### 3. Role-Based Navigation

```javascript
import RoleBasedNavigation from '../components/RoleBasedNavigation';

// Navigation automatically shows options based on user role
<RoleBasedNavigation onNavigate={(route) => router.push(route)} />
```

### 4. Security Testing

```javascript
import SecurityDashboard from '../components/SecurityDashboard';

// Test all role accesses
<SecurityDashboard />
```

## 🔧 Configuration

### Backend Configuration
The mobile app connects to your Spring Security backend at:
- **Base URL**: `http://192.168.3.51:8080/CandleSystem`
- **Login Endpoint**: `/login`
- **Logout Endpoint**: `/logout`
- **User Info Endpoint**: `/api/security/user-info`

### User Types and Roles
- **ADMIN**: Full system access, can manage all entities
- **DRIVER**: Delivery management, can access driver endpoints
- **RETAIL_STORE**: Order management, can access retail endpoints

### Authentication Endpoints
- **Login**: `POST /login` (form-based)
- **Logout**: `POST /logout`
- **User Info**: `GET /api/security/user-info`
- **Role Tests**: `GET /api/security/{role}-only`

## 📱 Mobile App Integration

### 1. Login Screen Updates
The existing `LoginScreen.js` has been updated to use the new authentication system:
- Uses `AuthService` for Spring Security integration
- Supports all three user types (Admin, Driver, Retail Store)
- Automatic role detection and assignment
- Session-based authentication

### 2. Navigation Updates
- `RoleBasedNavigation.js` provides role-specific navigation
- Different menu items for each user type
- Real-time role access testing
- Secure navigation with authentication checks

### 3. Security Dashboard
- `SecurityDashboard.js` for testing and monitoring
- Role-based access testing
- Authentication status display
- Security feature demonstration

## 🛡️ Security Best Practices

### 1. Session Management
- Sessions are managed by Spring Security backend
- Automatic logout on session expiry
- Secure cookie handling
- No sensitive data stored locally

### 2. Role-Based Access
- Each user type has specific permissions
- API endpoints are protected by role
- Navigation is filtered by user role
- Access is tested in real-time

### 3. Error Handling
- Authentication errors are handled gracefully
- Automatic logout on authentication failure
- User-friendly error messages
- Secure error logging

## 🧪 Testing Security

### 1. Role Access Testing
```javascript
// Test specific role access
const result = await testRoleAccess('ADMIN');

// Test all roles
const allTests = await secureApiService.testAllRoleAccesses();
```

### 2. Authentication Testing
```javascript
// Check authentication status
const isAuth = await authService.isAuthenticated();

// Get current user
const user = await authService.getCurrentUser();
```

### 3. Security Dashboard
Navigate to `/security-dashboard` to access the comprehensive security testing interface.

## 🔄 Integration with Existing Code

### 1. Existing API Services
The new security system integrates with your existing API services:
- `RetailStoreApi.js` - Updated for secure authentication
- `AdminApi.js` - Updated for secure authentication  
- `DriverApi.js` - Updated for secure authentication

### 2. Existing Components
- `LoginScreen.js` - Updated to use new authentication
- `useAuth.js` - Enhanced with new security features
- Navigation components - Updated for role-based access

### 3. Backward Compatibility
- Existing functionality is preserved
- New security features are additive
- Gradual migration to secure endpoints
- Fallback to original API calls if needed

## 📋 Implementation Checklist

- [x] AuthService created with Spring Security integration
- [x] SecureApiService created for authenticated requests
- [x] useAuth hook updated with new features
- [x] RoleBasedNavigation component created
- [x] SecurityDashboard component created
- [x] LoginScreen updated for new authentication
- [x] Security dashboard page created
- [x] Documentation created

## 🚨 Important Notes

1. **Backend Required**: The mobile app requires the Spring Security backend to be running
2. **Network Configuration**: Update the API base URL in `config.js` if needed
3. **Session Management**: Sessions are managed by the backend, not locally
4. **Role Testing**: Use the Security Dashboard to test role-based access
5. **Error Handling**: Authentication errors are handled automatically

## 🔗 Related Files

- `services/AuthService.js` - Main authentication service
- `services/SecureApiService.js` - Secure API service
- `hooks/useAuth.js` - Authentication hook
- `components/RoleBasedNavigation.js` - Role-based navigation
- `components/SecurityDashboard.js` - Security testing dashboard
- `app/security-dashboard.js` - Security dashboard page
- `components/LoginScreen.js` - Updated login screen

This integration provides a complete security solution for your mobile app with Spring Security backend integration! 🎉
