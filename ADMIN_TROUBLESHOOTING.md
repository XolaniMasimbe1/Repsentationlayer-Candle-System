# 🔧 Admin Controller Troubleshooting Guide

## ✅ **Backend Tests Created Successfully!**

I've created comprehensive tests for your AdminController and mobile app integration.

## 📁 **Files Created:**

### Backend Tests:
- `ADP3_Capstone_CandleSystem/src/test/java/ac/za/cput/controller/AdminControllerTest.java`
- `ADP3_Capstone_CandleSystem/src/main/java/ac/za/cput/factory/AdminFactory.java`

### Mobile App Integration Tests:
- `Repsentationlayer-Candle-System/test-admin-integration.js`
- `Repsentationlayer-Candle-System/mobile-app/test-admin-connection.js`
- `Repsentationlayer-Candle-System/mobile-app/test-mobile-admin.js`

## 🧪 **How to Test:**

### 1. **Backend Tests:**
```bash
# Navigate to backend project
cd ADP3_Capstone_CandleSystem

# Run the admin controller tests
mvn test -Dtest=AdminControllerTest
```

### 2. **Mobile App Integration Test:**
```bash
# Navigate to representation layer
cd Repsentationlayer-Candle-System

# Run the integration test
node test-admin-integration.js
```

### 3. **Mobile App Connection Test:**
```bash
# Navigate to mobile app
cd Repsentationlayer-Candle-System/mobile-app

# Test backend connection
node test-admin-connection.js

# Test mobile API service
node test-mobile-admin.js
```

## 🔍 **Common Issues & Solutions:**

### Issue 1: "Connection Refused" or "Network Error"
**Solution:**
1. Make sure your backend is running on port 8080
2. Check the IP address in `services/config.js`
3. Ensure your mobile device/emulator can reach the backend IP

### Issue 2: "CORS Error"
**Solution:**
- The backend has `@CrossOrigin(origins = "*")` which should allow all origins
- If still having issues, check if the backend is running and accessible

### Issue 3: "Login Failed" or "Registration Failed"
**Solution:**
1. Check the field names in the mobile app match the backend:
   - `username` ✅
   - `passwordHash` ✅
   - `email` ✅
   - `phoneNumber` ✅

### Issue 4: "Password Encoding Error"
**Solution:**
- The backend uses BCrypt encoding
- Use the `/register` endpoint for new admins (encodes passwords)
- Use the `/login` endpoint with plain text passwords

## 📱 **Mobile App Configuration:**

### Current Mobile App Setup:
```javascript
// services/config.js
BASE_URL: 'http://192.168.11.159:8080/CandleSystem'
```

### Admin API Usage:
```javascript
// Registration
await AdminApi.register({
  username: 'admin123',
  passwordHash: 'password123',
  email: 'admin@test.com',
  phoneNumber: '1234567890'
});

// Login
await AdminApi.login({
  username: 'admin123',
  passwordHash: 'password123'
});
```

## 🎯 **Test Coverage:**

### Backend Tests Include:
- ✅ Create admin
- ✅ Read admin by ID
- ✅ Register admin (with password encoding)
- ✅ Login admin (with password verification)
- ✅ Find by username
- ✅ Find by email
- ✅ Update admin
- ✅ Delete admin
- ✅ Get all admins
- ✅ Error handling scenarios

### Mobile App Tests Include:
- ✅ Backend connectivity
- ✅ CORS headers
- ✅ Admin registration
- ✅ Admin login
- ✅ All CRUD operations
- ✅ Error handling

## 🚀 **Quick Start:**

1. **Start your backend server**
2. **Run the integration test:**
   ```bash
   node test-admin-integration.js
   ```
3. **If tests pass, your mobile app should work!**
4. **If tests fail, check the error messages and fix accordingly**

## 📞 **Need Help?**

If you're still having issues:

1. **Check the backend logs** for any error messages
2. **Run the integration test** to see specific error details
3. **Verify the IP address** in the config matches your backend
4. **Ensure the backend is running** on the correct port

The tests I created will help you identify exactly what's working and what isn't! 🎉
