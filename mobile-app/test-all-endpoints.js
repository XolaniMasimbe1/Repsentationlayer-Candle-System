/**
 * Comprehensive Endpoint Test Script
 * 
 * This script tests all the key endpoints to ensure they're accessible
 * and returning proper JSON data instead of HTML.
 */

import API_CONFIG from './services/config';

const testAllEndpoints = async () => {
  console.log('🔍 Testing All Endpoints...\n');

  const endpoints = [
    // Public endpoints
    { name: 'Backend Ping', url: '/test/ping', method: 'GET' },
    { name: 'Product List', url: '/product/all', method: 'GET' },
    { name: 'Store Registration', url: '/store/register', method: 'POST', data: getTestStoreData() },
    { name: 'Store Login', url: '/store/login', method: 'POST', data: getTestLoginData() },
  ];

  for (const endpoint of endpoints) {
    await testEndpoint(endpoint);
  }

  console.log('\n✅ Endpoint testing complete!');
};

const testEndpoint = async (endpoint) => {
  console.log(`\n🧪 Testing ${endpoint.name}...`);
  
  try {
    const options = {
      method: endpoint.method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (endpoint.data) {
      options.body = JSON.stringify(endpoint.data);
    }

    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint.url}`, options);
    
    console.log(`  Status: ${response.status} ${response.statusText}`);
    console.log(`  Content-Type: ${response.headers.get('content-type')}`);
    
    if (response.ok) {
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        console.log(`  ✅ ${endpoint.name} - JSON response received`);
        console.log(`  Data preview:`, JSON.stringify(data).substring(0, 100) + '...');
      } else {
        const htmlContent = await response.text();
        console.log(`  ❌ ${endpoint.name} - HTML response received (this causes JSON parse errors)`);
        console.log(`  HTML preview:`, htmlContent.substring(0, 200) + '...');
      }
    } else {
      const errorText = await response.text();
      console.log(`  ⚠️ ${endpoint.name} - Error response:`, errorText.substring(0, 200));
    }
  } catch (error) {
    console.log(`  ❌ ${endpoint.name} - Network error:`, error.message);
  }
};

const getTestStoreData = () => ({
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
});

const getTestLoginData = () => ({
  storeEmail: 'test@example.com',
  passwordHash: 'test123'
});

// Run the test
testAllEndpoints();

export default testAllEndpoints;
