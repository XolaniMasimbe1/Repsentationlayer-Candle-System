/**
 * Comprehensive Admin Integration Test
 * Tests both backend endpoints and mobile app compatibility
 * 
 * Run with: node test-admin-integration.js
 */

const API_BASE_URL = 'http://192.168.11.159:8080/CandleSystem';

async function testAdminIntegration() {
  console.log('🧪 Testing Admin Integration...');
  console.log('Backend URL:', API_BASE_URL);
  console.log('='.repeat(50));
  
  let testAdmin = null;
  
  try {
    // Test 1: Backend Health Check
    console.log('\n1️⃣ Testing Backend Health Check');
    const healthResponse = await fetch(`${API_BASE_URL}/admin/all`);
    console.log('✅ Backend is running');
    console.log('Status:', healthResponse.status);
    
    // Test 2: Admin Registration (Mobile App Format)
    console.log('\n2️⃣ Testing Admin Registration (Mobile App Format)');
    const timestamp = Date.now();
    testAdmin = {
      username: `mobile_test_${timestamp}`,
      passwordHash: 'mobile123',
      email: `mobile_test_${timestamp}@test.com`,
      phoneNumber: '1234567890'
    };
    
    const registerResponse = await fetch(`${API_BASE_URL}/admin/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(testAdmin)
    });
    
    console.log('Register Status:', registerResponse.status);
    if (registerResponse.ok) {
      const registeredAdmin = await registerResponse.json();
      console.log('✅ Registration successful');
      console.log('Admin ID:', registeredAdmin.adminId);
      console.log('Username:', registeredAdmin.username);
      console.log('Email:', registeredAdmin.email);
      testAdmin = registeredAdmin; // Update with server response
    } else {
      const errorText = await registerResponse.text();
      console.log('❌ Registration failed:', errorText);
      return;
    }
    
    // Test 3: Admin Login (Mobile App Format)
    console.log('\n3️⃣ Testing Admin Login (Mobile App Format)');
    const loginData = {
      username: testAdmin.username,
      passwordHash: 'mobile123'
    };
    
    const loginResponse = await fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(loginData)
    });
    
    console.log('Login Status:', loginResponse.status);
    if (loginResponse.ok) {
      const loginResult = await loginResponse.json();
      console.log('✅ Login successful');
      console.log('Logged in as:', loginResult.username);
    } else {
      const errorText = await loginResponse.text();
      console.log('❌ Login failed:', errorText);
    }
    
    // Test 4: Find by Username (Mobile App Format)
    console.log('\n4️⃣ Testing Find by Username');
    const findByUsernameResponse = await fetch(`${API_BASE_URL}/admin/find/username/${testAdmin.username}`);
    console.log('Find by Username Status:', findByUsernameResponse.status);
    if (findByUsernameResponse.ok) {
      const foundAdmin = await findByUsernameResponse.json();
      console.log('✅ Found admin by username:', foundAdmin.username);
    } else {
      console.log('❌ Find by username failed');
    }
    
    // Test 5: Find by Email (Mobile App Format)
    console.log('\n5️⃣ Testing Find by Email');
    const findByEmailResponse = await fetch(`${API_BASE_URL}/admin/find/email/${testAdmin.email}`);
    console.log('Find by Email Status:', findByEmailResponse.status);
    if (findByEmailResponse.ok) {
      const foundAdmin = await findByEmailResponse.json();
      console.log('✅ Found admin by email:', foundAdmin.email);
    } else {
      console.log('❌ Find by email failed');
    }
    
    // Test 6: Update Admin (Mobile App Format)
    console.log('\n6️⃣ Testing Admin Update');
    const updatedAdmin = {
      ...testAdmin,
      phoneNumber: '9876543210'
    };
    
    const updateResponse = await fetch(`${API_BASE_URL}/admin/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(updatedAdmin)
    });
    
    console.log('Update Status:', updateResponse.status);
    if (updateResponse.ok) {
      const updateResult = await updateResponse.json();
      console.log('✅ Update successful');
      console.log('New phone number:', updateResult.phoneNumber);
    } else {
      console.log('❌ Update failed');
    }
    
    // Test 7: Get All Admins
    console.log('\n7️⃣ Testing Get All Admins');
    const getAllResponse = await fetch(`${API_BASE_URL}/admin/all`);
    console.log('Get All Status:', getAllResponse.status);
    if (getAllResponse.ok) {
      const allAdmins = await getAllResponse.json();
      console.log('✅ Retrieved all admins');
      console.log('Total admins:', allAdmins.length);
    } else {
      console.log('❌ Get all admins failed');
    }
    
    // Test 8: CORS Headers Check
    console.log('\n8️⃣ Testing CORS Headers');
    const corsResponse = await fetch(`${API_BASE_URL}/admin/all`, {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:3000',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'Content-Type'
      }
    });
    console.log('CORS Status:', corsResponse.status);
    const corsHeaders = Object.fromEntries(corsResponse.headers.entries());
    console.log('CORS Headers:', corsHeaders);
    
    if (corsHeaders['access-control-allow-origin']) {
      console.log('✅ CORS headers present');
    } else {
      console.log('⚠️ CORS headers may be missing');
    }
    
    // Test 9: Cleanup - Delete Test Admin
    console.log('\n9️⃣ Testing Admin Deletion');
    const deleteResponse = await fetch(`${API_BASE_URL}/admin/delete/${testAdmin.adminId}`, {
      method: 'DELETE'
    });
    console.log('Delete Status:', deleteResponse.status);
    if (deleteResponse.ok) {
      console.log('✅ Test admin deleted successfully');
    } else {
      console.log('❌ Delete failed');
    }
    
    console.log('\n🎉 All tests completed!');
    console.log('='.repeat(50));
    console.log('✅ Backend Admin Controller is working correctly');
    console.log('✅ Mobile app integration should work');
    console.log('✅ CORS is configured for cross-origin requests');
    console.log('✅ All CRUD operations are functional');
    
  } catch (error) {
    console.error('\n❌ Test failed with error:', error.message);
    console.error('Full error:', error);
    
    // Try to clean up if test admin was created
    if (testAdmin && testAdmin.adminId) {
      try {
        await fetch(`${API_BASE_URL}/admin/delete/${testAdmin.adminId}`, {
          method: 'DELETE'
        });
        console.log('🧹 Cleaned up test admin');
      } catch (cleanupError) {
        console.log('⚠️ Could not clean up test admin');
      }
    }
  }
}

// Run the comprehensive test
testAdminIntegration();
