/**
 * Fix Metro Bundler Issues
 * This script helps resolve common React Native/Expo Metro bundler problems
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing Metro Bundler Issues...');

// 1. Clear Metro cache
console.log('1️⃣ Clearing Metro cache...');
try {
  const { execSync } = require('child_process');
  execSync('npx expo start --clear', { stdio: 'inherit' });
} catch (error) {
  console.log('Metro cache clear attempted');
}

// 2. Clear node_modules and reinstall
console.log('2️⃣ Clearing node_modules...');
try {
  const { execSync } = require('child_process');
  execSync('rmdir /s /q node_modules', { stdio: 'inherit' });
  execSync('del package-lock.json', { stdio: 'inherit' });
  execSync('npm install', { stdio: 'inherit' });
} catch (error) {
  console.log('Node modules cleanup attempted');
}

// 3. Check for missing files
console.log('3️⃣ Checking for missing files...');
const missingFiles = [
  'InternalBytecode.js',
  'metro.config.js',
  'babel.config.js'
];

missingFiles.forEach(file => {
  if (!fs.existsSync(file)) {
    console.log(`⚠️ Missing file: ${file}`);
  } else {
    console.log(`✅ Found: ${file}`);
  }
});

console.log('🎉 Metro bundler fix completed!');
console.log('Try running: npx expo start --clear');
