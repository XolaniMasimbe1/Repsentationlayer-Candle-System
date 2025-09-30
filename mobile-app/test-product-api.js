/**
 * Product API Test Script
 * 
 * This script tests the product API endpoints to ensure they're accessible
 * without authentication and returning proper JSON data.
 */

import API_CONFIG from './services/config';

const testProductAPI = async () => {
  console.log('🛍️ Testing Product API...\n');

  try {
    // Test 1: Get all products
    console.log('1. Testing GET /product/all...');
    const allProductsResponse = await fetch(`${API_CONFIG.BASE_URL}/product/all`);
    
    console.log('Response status:', allProductsResponse.status);
    console.log('Response headers:', Object.fromEntries(allProductsResponse.headers.entries()));
    
    if (allProductsResponse.ok) {
      const products = await allProductsResponse.json();
      console.log('✅ Products loaded successfully:', products.length, 'products found');
      console.log('Sample product:', products[0] || 'No products available');
    } else {
      const errorText = await allProductsResponse.text();
      console.log('❌ Failed to load products:', errorText);
    }

    // Test 2: Test specific product endpoint
    console.log('\n2. Testing product endpoints...');
    const testEndpoints = [
      '/product/all',
      '/product/read/1', // Assuming product ID 1 exists
    ];

    for (const endpoint of testEndpoints) {
      try {
        const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`);
        console.log(`${endpoint}: ${response.status} ${response.statusText}`);
        
        if (response.ok) {
          const data = await response.json();
          console.log(`✅ ${endpoint} working - returned ${Array.isArray(data) ? data.length : 'object'} items`);
        } else {
          console.log(`❌ ${endpoint} failed`);
        }
      } catch (error) {
        console.log(`❌ ${endpoint} error:`, error.message);
      }
    }

    // Test 3: Check if backend is returning HTML instead of JSON
    console.log('\n3. Checking response content type...');
    const contentTypeResponse = await fetch(`${API_CONFIG.BASE_URL}/product/all`);
    const contentType = contentTypeResponse.headers.get('content-type');
    console.log('Content-Type:', contentType);
    
    if (contentType && contentType.includes('application/json')) {
      console.log('✅ Backend is returning JSON');
    } else {
      console.log('❌ Backend is returning HTML (this causes the JSON parse error)');
      const htmlContent = await contentTypeResponse.text();
      console.log('HTML content preview:', htmlContent.substring(0, 200) + '...');
    }

  } catch (error) {
    console.error('❌ Product API test failed:', error.message);
    console.log('\n🔧 Troubleshooting steps:');
    console.log('1. Make sure the backend server is running');
    console.log('2. Check if Spring Security is blocking product endpoints');
    console.log('3. Verify the product endpoints are configured as public');
    console.log('4. Check if there are any CORS issues');
  }
};

// Run the test
testProductAPI();

export default testProductAPI;
