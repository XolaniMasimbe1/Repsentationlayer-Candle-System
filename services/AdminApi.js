/**
 * Admin API Service for Candle System
 * 
 * This service handles all admin-related API operations including CRUD operations,
 * admin authentication, and admin management functionality.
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

class AdminApi {
  // Create a new admin
  async create(adminData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - create:', error);
      throw new Error(error.message || 'Failed to create admin');
    }
  }

  // Read admin by admin ID
  async read(adminId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/read/${adminId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - read:', error);
      throw new Error('Failed to fetch admin');
    }
  }

  // Update admin
  async update(adminData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - update:', error);
      throw new Error('Failed to update admin');
    }
  }

  // Delete admin
  async delete(adminId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/delete/${adminId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return true;
    } catch (error) {
      console.error('Admin API Error - delete:', error);
      throw new Error('Failed to delete admin');
    }
  }

  // Find admin by username
  async findByUsername(username) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/find/username/${username}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - findByUsername:', error);
      throw new Error('Failed to find admin by username');
    }
  }

  // Find admin by email
  async findByEmail(email) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/find/email/${email}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - findByEmail:', error);
      throw new Error('Failed to find admin by email');
    }
  }

  // Get all admins
  async getAll() {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/all`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - getAll:', error);
      throw new Error('Failed to fetch admins');
    }
  }

  // Register a new admin
  async register(adminData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Registration failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - register:', error);
      throw new Error(error.message || 'Registration failed');
    }
  }

  // Login admin
  async login(adminData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });
      
      if (!response.ok) {
        try {
          const errorData = await response.json();
          console.error('Admin login error response:', errorData);
          
          // Handle specific error cases based on status and response
          if (response.status === 403 && errorData.error && errorData.error.includes('blocked')) {
            throw new Error('Account is blocked. Please contact administrator.');
          } else if (response.status === 400 && errorData.error && errorData.error.includes('Invalid credentials')) {
            throw new Error('Invalid credentials');
          } else if (response.status === 404) {
            throw new Error('Admin not found. Please check your email address.');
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
            throw new Error('Admin not found. Please check your email address.');
          } else {
            throw new Error(`Login failed with status ${response.status}`);
          }
        }
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - login:', error);
      throw new Error(error.message || 'Login failed');
    }
  }
}

export default new AdminApi();
