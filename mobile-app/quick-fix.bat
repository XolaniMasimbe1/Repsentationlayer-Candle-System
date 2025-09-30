@echo off
echo 🔧 Quick Fix for Mobile App Issues
echo =================================

echo 1. Stopping any running processes...
taskkill /f /im node.exe 2>nul
taskkill /f /im expo.exe 2>nul

echo 2. Clearing Metro cache...
npx expo start --clear --no-dev --minify

echo 3. Installing missing dependencies...
npm install react-native-safe-area-context

echo 4. Updating Expo dependencies...
npx expo install --fix

echo 5. Starting fresh...
npx expo start --clear

echo ✅ Quick fix completed!
echo Try running your app now.
pause
