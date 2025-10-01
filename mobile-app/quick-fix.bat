@echo off
echo 🔧 Quick Fix for Mobile App Issues
echo =================================

echo 1. Running comprehensive fix script...
node fix-all-issues.js

echo 2. Installing missing dependencies...
npm install react-native-safe-area-context
npm install react-native-reanimated
npm install react-native-gesture-handler

echo 3. Updating Expo dependencies...
npx expo install --fix

echo 4. Clearing all caches...
npx expo r -c

echo 5. Starting fresh...
npx expo start --clear

echo ✅ Quick fix completed!
echo Try running your app now.
echo If you still have issues, check:
echo - Backend server is running on 192.168.3.51:8080
echo - Network connectivity to the backend
echo - All dependencies are installed
pause
