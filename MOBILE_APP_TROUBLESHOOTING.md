# 🔧 Mobile App Troubleshooting Guide

## ❌ **Current Issues:**

1. **Metro Bundler Error**: `ENOENT: no such file or directory, open 'InternalBytecode.js'`
2. **Admin Registration Error**: `Registration failed`
3. **React Native Safe Area Context Warning**

## ✅ **Solutions:**

### **1. Fix Metro Bundler Issues:**

#### **Option A: Clear Cache and Restart**
```bash
# Navigate to mobile app directory
cd Repsentationlayer-Candle-System/mobile-app

# Clear Metro cache
npx expo start --clear

# If that doesn't work, try:
npx expo r -c
```

#### **Option B: Complete Cleanup**
```bash
# Navigate to mobile app directory
cd Repsentationlayer-Candle-System/mobile-app

# Stop any running processes
# Press Ctrl+C to stop Metro

# Clear all caches
npx expo start --clear
rm -rf node_modules
rm package-lock.json
npm install

# Restart
npx expo start
```

#### **Option C: Reset Metro Completely**
```bash
# Navigate to mobile app directory
cd Repsentationlayer-Candle-System/mobile-app

# Stop Metro
# Press Ctrl+C

# Clear everything
npx expo r -c
rm -rf .expo
rm -rf node_modules
rm package-lock.json

# Reinstall
npm install

# Start fresh
npx expo start
```

### **2. Fix Admin Registration:**

#### **Check Backend Connection:**
```bash
# Test backend connection
cd Repsentationlayer-Candle-System
node test-login-fix.js
```

#### **Verify Admin Registration Data:**
The mobile app should send:
```javascript
{
  username: "admin123",
  passwordHash: "password123",
  email: "admin@test.com",
  phoneNumber: "1234567890"
}
```

#### **Check Backend Logs:**
Look for these errors in your backend console:
- "Registration failed: Username already exists"
- "Registration failed: Email already exists"
- "Registration failed: Password is null or empty"

### **3. Fix React Native Safe Area Context:**

#### **Install Missing Dependency:**
```bash
cd Repsentationlayer-Candle-System/mobile-app
npm install react-native-safe-area-context
```

#### **Update Expo SDK:**
```bash
npx expo install --fix
```

## 🧪 **Step-by-Step Fix:**

### **Step 1: Stop Everything**
1. Stop Metro bundler (Ctrl+C)
2. Close your mobile app/emulator
3. Close any terminal windows

### **Step 2: Clean Everything**
```bash
cd Repsentationlayer-Candle-System/mobile-app

# Clear Metro cache
npx expo r -c

# Remove node_modules
rmdir /s /q node_modules
del package-lock.json

# Reinstall dependencies
npm install
```

### **Step 3: Fix Dependencies**
```bash
# Install missing safe area context
npm install react-native-safe-area-context

# Update Expo dependencies
npx expo install --fix
```

### **Step 4: Test Backend Connection**
```bash
cd ..
node test-login-fix.js
```

### **Step 5: Restart Mobile App**
```bash
cd mobile-app
npx expo start --clear
```

## 🔍 **Debugging Steps:**

### **1. Check Backend Status:**
- Is your backend running on port 8080?
- Can you access `http://192.168.11.159:8080/CandleSystem/admin/all`?

### **2. Check Mobile App Configuration:**
- Is the IP address correct in `services/config.js`?
- Are you using the right network (WiFi vs mobile data)?

### **3. Check Registration Data:**
- Are all required fields filled?
- Is the password and confirm password matching?
- Is the email format valid?

## 📱 **Expected Results After Fix:**

### **Metro Bundler:**
- ✅ No more `InternalBytecode.js` errors
- ✅ App loads without Metro errors
- ✅ Hot reload works properly

### **Admin Registration:**
- ✅ Registration form shows confirm password field
- ✅ Validation works (password matching)
- ✅ Registration succeeds with backend
- ✅ User can login after registration

### **General App:**
- ✅ No more safe area context warnings
- ✅ All dependencies properly installed
- ✅ App runs smoothly

## 🚨 **If Issues Persist:**

### **1. Check Network:**
- Ensure mobile device and computer are on same WiFi
- Try different IP address if needed
- Check firewall settings

### **2. Check Backend:**
- Ensure backend is running
- Check backend logs for errors
- Verify database connection

### **3. Check Mobile App:**
- Try on different device/emulator
- Check Expo Go app version
- Try clearing Expo Go cache

## 📞 **Quick Commands:**

```bash
# Fix Metro issues
npx expo start --clear

# Fix dependencies
npm install react-native-safe-area-context
npx expo install --fix

# Test backend
node test-login-fix.js

# Restart everything
npx expo r -c && npm install && npx expo start
```

The key is to clear all caches and restart everything fresh! 🎉
