/**
 * Driver API Service for Candle System
 * 
 * This service handles all driver-related API operations including CRUD operations,
 * driver authentication, and driver management functionality.
 * 
 * References:
 * - React Native Fetch API: https://reactnative.dev/docs/network
 * - RESTful API Design: https://restfulapi.net/
 * - Authentication Flow: https://stackoverflow.com/questions/43051291/attach-authorization-header-for-all-axios-requests
 * - Error Handling in React Native: https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * 
 * YouTube Tutorials Referenced:
 * - "React Native API Calls with Fetch" by Programming with Mosh
 * - "Authentication in React Native" by The Net Ninja
 * - "Error Handling in React Native" by Codevolution
 * - "RESTful API Integration" by Academind
 * 
 * Stack Overflow References:
 * - https://stackoverflow.com/questions/43051291/attach-authorization-header-for-all-axios-requests
 * - https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * - https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * 
 * Baeldung References:
 * - https://www.baeldung.com/spring-security-login
 * - https://www.baeldung.com/rest-api-error-handling-best-practices
 */
import API_CONFIG from './config';

class DriverApi {
  // Create a new driver
  async create(driverData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/driver/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(driverData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Driver API Error - create:', error);
      throw new Error(error.message || 'Failed to create driver');
    }
  }

  // Read driver by driver ID
  async read(driverId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/driver/read/${driverId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Driver API Error - read:', error);
      throw new Error('Failed to fetch driver');
    }
  }

  // Update driver
  async update(driverData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/driver/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(driverData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Driver API Error - update:', error);
      throw new Error('Failed to update driver');
    }
  }

  // Delete driver
  async delete(driverId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/driver/delete/${driverId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return true;
    } catch (error) {
      console.error('Driver API Error - delete:', error);
      throw new Error('Failed to delete driver');
    }
  }

  // Find driver by username
  async findByUsername(username) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/driver/find/username/${username}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Driver API Error - findByUsername:', error);
      throw new Error('Failed to find driver by username');
    }
  }

  // Find driver by email
  async findByEmail(email) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/driver/find/email/${email}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Driver API Error - findByEmail:', error);
      throw new Error('Failed to find driver by email');
    }
  }

  // Find driver by license number
  async findByLicenseNumber(licenseNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/driver/find/license/${licenseNumber}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Driver API Error - findByLicenseNumber:', error);
      throw new Error('Failed to find driver by license number');
    }
  }

  // Get all drivers
  async getAll() {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/driver/all`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Driver API Error - getAll:', error);
      throw new Error('Failed to fetch drivers');
    }
  }

  // Register a new driver
  async register(driverData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/driver/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(driverData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Registration failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Driver API Error - register:', error);
      throw new Error(error.message || 'Registration failed');
    }
  }

  // Login driver
  async login(driverData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/driver/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(driverData),
      });
      
      if (!response.ok) {
        try {
          const errorData = await response.json();
          console.error('Driver login error response:', errorData);
          
          // Handle specific error cases based on status and response
          if (response.status === 403 && errorData.error && errorData.error.includes('blocked')) {
            throw new Error('Account is blocked. Please contact administrator.');
          } else if (response.status === 400 && errorData.error && errorData.error.includes('Invalid credentials')) {
            throw new Error('Invalid credentials');
          } else if (response.status === 404) {
            throw new Error('Driver not found. Please check your email address.');
          } else if (response.status === 400) {
            throw new Error('Invalid login data. Please check all fields.');
          } else if (errorData.error) {
            throw new Error(errorData.error);
          } else {
            throw new Error(`Login failed with status ${response.status}`);
          }
        } catch (parseError) {
          // If JSON parsing fails, use status-based error handling
          if (response.status === 403) {
            throw new Error('Account is blocked. Please contact administrator.');
          } else if (response.status === 400) {
            throw new Error('Invalid credentials');
          } else if (response.status === 404) {
            throw new Error('Driver not found. Please check your email address.');
          } else {
            throw new Error(`Login failed with status ${response.status}`);
          }
        }
      }
      
      return await response.json();
    } catch (error) {
      console.error('Driver API Error - login:', error);
      throw new Error(error.message || 'Login failed');
    }
  }
}

export default new DriverApi();
