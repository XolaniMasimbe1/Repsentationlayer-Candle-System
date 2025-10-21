/**
 * Admin API Service for Candle System
 * Handles all admin-related API operations with JWT authentication
 */
import API_CONFIG from './config';
import JwtAuthService from './JwtAuthService';

class AdminApi {
  // Create a new admin
  async create(adminData) {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/create`, {
        method: 'POST',
        body: JSON.stringify(adminData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - create:', error);
      throw new Error('Failed to create admin');
    }
  }

  // Read admin by ID
  async read(adminId) {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/read/${adminId}`);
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
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/update`, {
        method: 'PUT',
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

  // Get all admins
  async getAll() {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/all`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - getAll:', error);
      throw new Error('Failed to fetch admins');
    }
  }

  // Register new admin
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
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - register:', error);
      throw new Error('Failed to register admin');
    }
  }

  // Login admin
  async login(loginData) {
    try {
      console.log('Attempting admin login at:', `${API_CONFIG.BASE_URL}/auth/admin/login`);
      console.log('Login data:', loginData);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });
      
      console.log('Login response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Login error response:', errorData);
        const errorMessage = errorData.error || 'Admin login failed';
        
        // Handle specific error messages
        if (errorMessage.includes('Account is blocked')) {
          throw new Error('Your account is blocked because the admin blocked it. Please contact administrator.');
        } else if (errorMessage.includes('Invalid password')) {
          throw new Error('Incorrect password. Please check your password and try again.');
        } else if (errorMessage.includes('Admin not found')) {
          throw new Error('Admin not found. Please check your email address.');
        } else {
          throw new Error(errorMessage);
        }
      }
      
      const result = await response.json();
      console.log('Admin login successful');
      console.log('JWT Token received:', result.token);
      
      // Store authentication data
      JwtAuthService.storeAuthData(result.token, result.user);
      
      return result;
    } catch (error) {
      console.error('Admin API Error - login:', error);
      throw new Error(error.message || 'Admin login failed');
    }
  }

  // Get admin dashboard data
  async getDashboardData() {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/dashboard`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - getDashboardData:', error);
      throw new Error('Failed to fetch dashboard data');
    }
  }

  // Get all retail stores (admin only)
  async getAllRetailStores() {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/stores`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - getAllRetailStores:', error);
      throw new Error('Failed to fetch retail stores');
    }
  }

  // Block retail store (admin action) - uses store controller endpoint
  async blockRetailStore(storeId) {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/store/block/${storeId}`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - blockRetailStore:', error);
      throw new Error('Failed to block retail store');
    }
  }

  // Unblock retail store (admin action) - uses store controller endpoint
  async unblockRetailStore(storeId) {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/store/unblock/${storeId}`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - unblockRetailStore:', error);
      throw new Error('Failed to unblock retail store');
    }
  }

  // Block admin account
  async blockAdmin(adminId) {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/block/${adminId}`, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - blockAdmin:', error);
      throw new Error('Failed to block admin');
    }
  }

  // Unblock admin account
  async unblockAdmin(adminId) {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/unblock/${adminId}`, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - unblockAdmin:', error);
      throw new Error('Failed to unblock admin');
    }
  }

  // Update admin password
  async updatePassword(payload) {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/update-password`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - updatePassword:', error);
      throw new Error('Failed to update password');
    }
  }

  // Get all orders (admin view)
  async getAllOrders() {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/orders`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - getAllOrders:', error);
      throw new Error('Failed to fetch orders');
    }
  }

  // Get system statistics
  async getSystemStats() {
    try {
      const response = await JwtAuthService.authenticatedRequest(`${API_CONFIG.BASE_URL}/admin/stats`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - getSystemStats:', error);
      throw new Error('Failed to fetch system statistics');
    }
  }
}

export default new AdminApi();