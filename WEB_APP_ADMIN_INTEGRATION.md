# Web App Admin Integration Guide

## Overview
This guide explains how to use the admin setup functionality in the web app to create admin accounts and access the admin dashboard.

## Features Added

### 1. **AdminSetup Component**
- **Location:** `src/components/AdminSetup.js`
- **Purpose:** Provides easy admin account creation
- **Features:**
  - Create default admin (username: admin, password: admin123)
  - Create super admin (username: superadmin, password: SuperAdmin123!)
  - View existing admin accounts
  - Real-time feedback and error handling

### 2. **Enhanced AdminApi Service**
- **Location:** `src/services/AdminApi.js`
- **New Methods:**
  - `createDefaultAdmin()` - Creates default admin account
  - `createSuperAdmin()` - Creates super admin account
  - `getAdminCredentials()` - Lists all admin accounts

### 3. **Updated AdminLoginPage**
- **Location:** `src/pages/AdminLoginPage.js`
- **New Features:**
  - Integrated AdminSetup component
  - Toggle between login and setup modes
  - Auto-fill credentials after admin creation
  - Setup button for easy access

## How to Use

### **Step 1: Access Admin Login**
Navigate to: `http://localhost:3000/admin`

### **Step 2: Create Admin Accounts**
1. Click "Setup Admin Accounts" button
2. Choose between:
   - **Default Admin**: Simple credentials (admin/admin123)
   - **Super Admin**: Strong credentials (superadmin/SuperAdmin123!)
3. Click the respective "Create" button
4. Wait for success confirmation

### **Step 3: Login with Created Credentials**
1. Return to login form (automatically filled with credentials)
2. Click "Access Admin Panel"
3. You'll be redirected to the admin dashboard

## API Endpoints Used

### **Backend Endpoints:**
- `POST /admin/create-default-admin` - Creates default admin
- `POST /admin/create-super-admin` - Creates super admin  
- `GET /admin/credentials` - Lists all admin accounts
- `POST /admin/login` - Admin login

### **Frontend Integration:**
- All endpoints are integrated in `AdminApi.js`
- Error handling and loading states included
- Real-time feedback for user actions

## Admin Account Details

### **Default Admin**
- **Username:** `admin`
- **Email:** `admin@candlesystem.com`
- **Password:** `admin123`
- **Use Case:** Quick setup, basic access

### **Super Admin**
- **Username:** `superadmin`
- **Email:** `superadmin@candlesystem.com`
- **Password:** `SuperAdmin123!`
- **Use Case:** Production use, secure access

## Security Features

### **Password Security**
- All passwords are hashed using BCrypt
- Strong password requirements for super admin
- Secure storage in database

### **Access Control**
- Admin-only routes protected
- Session management
- Secure authentication flow

## Troubleshooting

### **If Admin Creation Fails:**
1. Check backend is running on `http://localhost:8080`
2. Verify database connection
3. Check browser console for errors
4. Ensure API endpoints are accessible

### **If Login Fails:**
1. Verify admin account was created successfully
2. Check credentials are correct
3. Ensure backend authentication is working
4. Check network connectivity

### **Common Issues:**
- **CORS Errors:** Ensure backend allows frontend origin
- **Network Errors:** Check API_CONFIG.BASE_URL in config.js
- **Authentication Errors:** Verify admin exists in database

## File Structure

```
web-app/src/
├── components/
│   └── AdminSetup.js          # Admin setup component
├── pages/
│   └── AdminLoginPage.js      # Updated admin login page
├── services/
│   └── AdminApi.js           # Enhanced admin API service
└── App.css                   # Updated with admin setup styles
```

## Development Notes

### **Adding New Admin Features:**
1. Add new methods to `AdminApi.js`
2. Update `AdminSetup.js` if needed
3. Add corresponding backend endpoints
4. Update CSS for new components

### **Customizing Admin Setup:**
- Modify `AdminSetup.js` for different admin types
- Update CSS in `App.css` for styling changes
- Add validation in `AdminApi.js` for custom requirements

## Testing the Integration

### **Manual Testing Steps:**
1. Start backend: `mvn spring-boot:run`
2. Start frontend: `npm start`
3. Navigate to `/admin`
4. Click "Setup Admin Accounts"
5. Create an admin account
6. Login with created credentials
7. Verify access to admin dashboard

### **API Testing:**
```bash
# Test default admin creation
curl -X POST http://localhost:8080/admin/create-default-admin

# Test super admin creation  
curl -X POST http://localhost:8080/admin/create-super-admin

# Test admin login
curl -X POST http://localhost:8080/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "passwordHash": "admin123"}'
```

## Next Steps

1. **Customize Admin Types:** Add more admin account types
2. **Enhanced Security:** Add two-factor authentication
3. **Admin Management:** Add admin account management features
4. **Audit Logging:** Track admin actions and access
5. **Role-Based Access:** Implement different admin permission levels

## Support

For issues or questions:
1. Check browser console for errors
2. Verify backend logs for API issues
3. Test API endpoints directly with curl
4. Ensure all dependencies are installed
