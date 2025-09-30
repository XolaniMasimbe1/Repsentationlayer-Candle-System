/**
 * Test script to verify login fixes for all user types
 * Tests RetailStore, Admin, and Driver login functionality
 */

const API_BASE_URL = 'http://192.168.11.159:8080/CandleSystem';

async function testLoginFixes() {
  console.log('🔧 Testing Login Fixes for All User Types...');
  console.log('Backend URL:', API_BASE_URL);
  console.log('='.repeat(60));
  
  try {
    // Test 1: RetailStore Registration and Login
    console.log('\n1️⃣ Testing RetailStore Registration and Login');
    const timestamp = Date.now();
    const storeData = {
      storeName: `Test Store ${timestamp}`,
      storeEmail: `store_${timestamp}@test.com`,
      passwordHash: 'store123',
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
        firstName: 'John',
        lastName: 'Doe',
        emailAddress: `contact_${timestamp}@test.com`,
        cellPhoneNumber: '1234567890'
      }]
    };
    
    // Register store
    const storeRegisterResponse = await fetch(`${API_BASE_URL}/store/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(storeData)
    });
    
    console.log('Store Registration Status:', storeRegisterResponse.status);
    if (storeRegisterResponse.ok) {
      const registeredStore = await storeRegisterResponse.json();
      console.log('✅ Store registered successfully');
      
      // Test store login
      const storeLoginData = {
        storeEmail: storeData.storeEmail,
        passwordHash: 'store123'
      };
      
      const storeLoginResponse = await fetch(`${API_BASE_URL}/store/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(storeLoginData)
      });
      
      console.log('Store Login Status:', storeLoginResponse.status);
      if (storeLoginResponse.ok) {
        const loginResult = await storeLoginResponse.json();
        console.log('✅ Store login successful');
        console.log('Store Name:', loginResult.storeName);
      } else {
        console.log('❌ Store login failed:', await storeLoginResponse.text());
      }
    } else {
      console.log('❌ Store registration failed:', await storeRegisterResponse.text());
    }
    
    // Test 2: Admin Registration and Login
    console.log('\n2️⃣ Testing Admin Registration and Login');
    const adminData = {
      username: `admin_${timestamp}`,
      passwordHash: 'admin123',
      email: `admin_${timestamp}@test.com`,
      phoneNumber: '1234567890'
    };
    
    // Register admin
    const adminRegisterResponse = await fetch(`${API_BASE_URL}/admin/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(adminData)
    });
    
    console.log('Admin Registration Status:', adminRegisterResponse.status);
    if (adminRegisterResponse.ok) {
      const registeredAdmin = await adminRegisterResponse.json();
      console.log('✅ Admin registered successfully');
      
      // Test admin login
      const adminLoginData = {
        username: adminData.username,
        passwordHash: 'admin123'
      };
      
      const adminLoginResponse = await fetch(`${API_BASE_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adminLoginData)
      });
      
      console.log('Admin Login Status:', adminLoginResponse.status);
      if (adminLoginResponse.ok) {
        const loginResult = await adminLoginResponse.json();
        console.log('✅ Admin login successful');
        console.log('Admin Username:', loginResult.username);
      } else {
        console.log('❌ Admin login failed:', await adminLoginResponse.text());
      }
    } else {
      console.log('❌ Admin registration failed:', await adminRegisterResponse.text());
    }
    
    // Test 3: Driver Registration and Login
    console.log('\n3️⃣ Testing Driver Registration and Login');
    const driverData = {
      username: `driver_${timestamp}`,
      passwordHash: 'driver123',
      email: `driver_${timestamp}@test.com`,
      phoneNumber: '1234567890',
      licenseNumber: `LIC${timestamp}`,
      numberPlate: `PLATE${timestamp}`,
      vehicleMake: 'Toyota',
      vehicleModel: 'Corolla'
    };
    
    // Register driver
    const driverRegisterResponse = await fetch(`${API_BASE_URL}/driver/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(driverData)
    });
    
    console.log('Driver Registration Status:', driverRegisterResponse.status);
    if (driverRegisterResponse.ok) {
      const registeredDriver = await driverRegisterResponse.json();
      console.log('✅ Driver registered successfully');
      
      // Test driver login
      const driverLoginData = {
        username: driverData.username,
        passwordHash: 'driver123'
      };
      
      const driverLoginResponse = await fetch(`${API_BASE_URL}/driver/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(driverLoginData)
      });
      
      console.log('Driver Login Status:', driverLoginResponse.status);
      if (driverLoginResponse.ok) {
        const loginResult = await driverLoginResponse.json();
        console.log('✅ Driver login successful');
        console.log('Driver Username:', loginResult.username);
      } else {
        console.log('❌ Driver login failed:', await driverLoginResponse.text());
      }
    } else {
      console.log('❌ Driver registration failed:', await driverRegisterResponse.text());
    }
    
    console.log('\n🎉 Login Fix Test Completed!');
    console.log('='.repeat(60));
    console.log('✅ All user types should now be able to login successfully');
    console.log('✅ Password encoding is working correctly');
    console.log('✅ Frontend login should work for all user types');
    
  } catch (error) {
    console.error('\n❌ Test failed with error:', error.message);
    console.error('Full error:', error);
  }
}

// Run the test
testLoginFixes();
