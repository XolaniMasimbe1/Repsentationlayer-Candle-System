/**
 * API Connectivity Test Script
 * This script tests the connection to the backend API
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');

console.log('🔍 Testing API Connectivity...');
console.log('================================');

const API_BASE_URL = 'http://192.168.3.51:8080/CandleSystem';

// Test functions
async function testBasicConnectivity() {
  console.log('1️⃣ Testing basic connectivity...');
  
  return new Promise((resolve) => {
    const url = new URL(`${API_BASE_URL}/product/all`);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: 'GET',
      timeout: 5000,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      console.log(`✅ Server responded with status: ${res.statusCode}`);
      console.log(`✅ Headers: ${JSON.stringify(res.headers, null, 2)}`);
      resolve(true);
    });

    req.on('error', (error) => {
      console.log(`❌ Connection failed: ${error.message}`);
      console.log('   Possible causes:');
      console.log('   - Backend server is not running');
      console.log('   - Wrong IP address or port');
      console.log('   - Firewall blocking the connection');
      console.log('   - Network connectivity issues');
      resolve(false);
    });

    req.on('timeout', () => {
      console.log('❌ Request timed out');
      console.log('   - Server may be slow or unresponsive');
      console.log('   - Network latency issues');
      req.destroy();
      resolve(false);
    });

    req.setTimeout(5000);
    req.end();
  });
}

async function testProductEndpoint() {
  console.log('2️⃣ Testing product endpoint...');
  
  try {
    const response = await fetch(`${API_BASE_URL}/product/all`);
    
    if (response.ok) {
      const products = await response.json();
      console.log(`✅ Product endpoint working - Found ${products.length} products`);
      return true;
    } else {
      console.log(`❌ Product endpoint failed - Status: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ Product endpoint error: ${error.message}`);
    return false;
  }
}

async function testBackendHealth() {
  console.log('3️⃣ Testing backend health...');
  
  try {
    // Try to access a simple endpoint
    const response = await fetch(`${API_BASE_URL}/product/all`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      console.log('✅ Backend is healthy and responding');
      return true;
    } else {
      console.log(`⚠️ Backend responded but with status: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ Backend health check failed: ${error.message}`);
    return false;
  }
}

// Main test function
async function runConnectivityTests() {
  console.log('Starting API connectivity tests...\n');
  
  const basicTest = await testBasicConnectivity();
  console.log('');
  
  const productTest = await testProductEndpoint();
  console.log('');
  
  const healthTest = await testBackendHealth();
  console.log('');
  
  // Summary
  console.log('📊 Test Results Summary:');
  console.log('========================');
  console.log(`Basic Connectivity: ${basicTest ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Product Endpoint: ${productTest ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Backend Health: ${healthTest ? '✅ PASS' : '❌ FAIL'}`);
  
  if (basicTest && productTest && healthTest) {
    console.log('\n🎉 All tests passed! Your API is working correctly.');
    console.log('The mobile app should be able to connect to the backend.');
  } else {
    console.log('\n⚠️ Some tests failed. Please check:');
    console.log('1. Is your backend server running?');
    console.log('2. Is the IP address correct? (192.168.3.51:8080)');
    console.log('3. Are there any firewall restrictions?');
    console.log('4. Is the network connection stable?');
  }
}

// Run the tests
runConnectivityTests().catch(console.error);
