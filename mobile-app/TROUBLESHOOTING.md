# Mobile App Troubleshooting Guide

## Common Issues and Solutions

### 1. Network Request Failed Error

**Error**: `Product API Error - getAll: [TypeError: Network request failed]`

**Causes**:
- Backend server is not running
- Wrong IP address in configuration
- Network connectivity issues
- Firewall blocking requests

**Solutions**:
1. **Check Backend Server**: Ensure your Spring Boot backend is running on `192.168.3.51:8080`
2. **Verify IP Address**: Check `services/config.js` has the correct IP
3. **Test Connectivity**: Run `node test-api-connectivity.js`
4. **Check Network**: Ensure both devices are on the same network

### 2. Metro Bundler Issues

**Error**: `ENOENT: no such file or directory, open 'InternalBytecode.js'`

**Causes**:
- Metro cache corruption
- Missing configuration files
- Node modules issues

**Solutions**:
1. **Run Fix Script**: Execute `node fix-all-issues.js`
2. **Clear Caches**: Run `npx expo r -c`
3. **Reinstall Dependencies**: Run `npm install`
4. **Restart Metro**: Run `npx expo start --clear`

### 3. API Configuration Issues

**Error**: `Failed to fetch products`

**Causes**:
- Incorrect API base URL
- Missing headers
- CORS issues

**Solutions**:
1. **Check Config**: Verify `services/config.js` has correct URL
2. **Test API**: Use `test-api-connectivity.js` to verify
3. **Check Headers**: Ensure proper Content-Type headers

## Quick Fix Commands

### For Network Issues:
```bash
# Test API connectivity
node test-api-connectivity.js

# Check if backend is running
ping 192.168.3.51

# Test specific endpoint
curl http://192.168.3.51:8080/CandleSystem/product/all
```

### For Metro Issues:
```bash
# Clear all caches
npx expo r -c

# Reset Metro bundler
npx expo start --clear

# Reinstall dependencies
rm -rf node_modules
npm install
```

### For Configuration Issues:
```bash
# Run comprehensive fix
node fix-all-issues.js

# Quick fix (Windows)
quick-fix.bat
```

## Step-by-Step Troubleshooting

### Step 1: Verify Backend Server
1. Open your Spring Boot application
2. Check if it's running on port 8080
3. Test in browser: `http://192.168.3.51:8080/CandleSystem/product/all`

### Step 2: Check Network Configuration
1. Verify IP address in `services/config.js`
2. Ensure no extra spaces in URL
3. Test with `node test-api-connectivity.js`

### Step 3: Fix Metro Issues
1. Stop all running processes
2. Run `node fix-all-issues.js`
3. Clear caches with `npx expo r -c`
4. Restart with `npx expo start --clear`

### Step 4: Test Mobile App
1. Ensure backend is running
2. Start mobile app with `npx expo start`
3. Check console for any remaining errors

## Configuration Files

### API Configuration (`services/config.js`)
```javascript
const API_CONFIG = {
  BASE_URL: 'http://192.168.3.51:8080/CandleSystem',
  // ... rest of config
};
```

### Metro Configuration (`metro.config.js`)
```javascript
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
// ... configuration
module.exports = config;
```

### Babel Configuration (`babel.config.js`)
```javascript
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin',
      // ... other plugins
    ],
  };
};
```

## Common Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| `Network request failed` | Backend not running | Start backend server |
| `ENOENT: InternalBytecode.js` | Metro cache issue | Clear Metro cache |
| `Failed to fetch products` | API endpoint issue | Check API configuration |
| `TypeError: Network request failed` | Network connectivity | Check network and IP |

## Prevention Tips

1. **Always start backend first** before running mobile app
2. **Use consistent IP addresses** across all configurations
3. **Clear caches regularly** to prevent Metro issues
4. **Test API connectivity** before starting mobile app
5. **Keep dependencies updated** to avoid compatibility issues

## Getting Help

If issues persist:
1. Check the console logs for specific error messages
2. Run the connectivity test script
3. Verify all configuration files are present
4. Ensure all dependencies are installed
5. Try the comprehensive fix script

## Files to Check

- `services/config.js` - API configuration
- `metro.config.js` - Metro bundler configuration
- `babel.config.js` - Babel configuration
- `package.json` - Dependencies
- `app.json` - Expo configuration
