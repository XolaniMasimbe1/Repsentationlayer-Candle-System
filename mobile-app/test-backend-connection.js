/**
 * Backend Connection Test Script
 * 
 * This script tests the connection to the Spring Security backend
 * and verifies that registration endpoints are accessible.
 */

import API_CONFIG from './services/config';

const testBackendConnection = async () => {
  console.log('🔍 Testing Backend Connection...\n');

  try {
    // Test 1: Basic connectivity
    console.log('1. Testing basic connectivity...');
    const pingResponse = await fetch(`${API_CONFIG.BASE_URL}/test/ping`);
    if (pingResponse.ok) {
      const pingResult = await pingResponse.text();
      console.log('✅ Backend is running:', pingResult);
    } else {
      console.log('❌ Backend ping failed:', pingResponse.status);
    }

    // Test 2: Security configuration
    console.log('\n2. Testing security configuration...');
    const securityResponse = await fetch(`${API_CONFIG.BASE_URL}/test/security`);
    if (securityResponse.ok) {
      const securityResult = await securityResponse.text();
      console.log('✅ Security is working:', securityResult);
    } else {
      console.log('❌ Security test failed:', securityResponse.status);
    }

    // Test 3: Registration endpoint accessibility
    console.log('\n3. Testing registration endpoint...');
    const testStoreData = {
      storeName: 'Test Store',
      storeEmail: 'test@example.com',
      passwordHash: 'test123',
      address: {
        streetNumber: '123',
        streetName: 'Test Street',
        suburb: 'Test Suburb',
        city: 'Test City',
        province: 'WESTERN_CAPE',
        postalCode: '1234',
        country: 'South Africa'
      },
      contactPersons: [{
        firstName: 'Test',
        lastName: 'User',
        emailAddress: 'test@example.com',
        cellPhoneNumber: '0123456789'
      }]
    };

    const registerResponse = await fetch(`${API_CONFIG.BASE_URL}/store/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testStoreData),
    });

    console.log('Registration endpoint status:', registerResponse.status);
    
    if (registerResponse.status === 400) {
      console.log('✅ Registration endpoint is accessible (400 = validation error, which is expected)');
    } else if (registerResponse.status === 401) {
      console.log('❌ Registration endpoint requires authentication (this is the problem!)');
    } else if (registerResponse.status === 200 || registerResponse.status === 201) {
      console.log('✅ Registration endpoint is working!');
    } else {
      console.log('⚠️ Registration endpoint returned:', registerResponse.status);
    }

    // Test 4: Check if backend is accessible from mobile
    console.log('\n4. Testing mobile app connectivity...');
    const mobileTestResponse = await fetch(`${API_CONFIG.BASE_URL}/store/all`);
    console.log('Store list endpoint status:', mobileTestResponse.status);

  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    console.log('\n🔧 Troubleshooting steps:');
    console.log('1. Make sure the backend server is running on port 8080');
    console.log('2. Check if the IP address is correct in config.js');
    console.log('3. Verify the backend is accessible from your mobile device');
    console.log('4. Check if any firewall is blocking the connection');
  }
};

// Run the test
testBackendConnection();

export default testBackendConnection;
