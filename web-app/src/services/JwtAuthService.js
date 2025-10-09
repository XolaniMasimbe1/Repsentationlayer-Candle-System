/**
 * JWT Authentication Service for Web App
 * Handles login, token storage, and authentication state
 */
import API_CONFIG from './config';

class JwtAuthService {
  constructor() {
    this.tokenKey = 'jwt_token';
    this.userKey = 'user_data';
  }


  /**
   * Store login
   */
  async loginStore(email, password) {
    try {
      console.log('Attempting store login at:', `${API_CONFIG.BASE_URL}/auth/store/login`);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/store/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.error || 'Store login failed';
        
        // Handle specific error messages
        if (errorMessage.includes('Account is blocked')) {
          throw new Error('Your account is blocked because the admin blocked it. Please contact administrator.');
        } else if (errorMessage.includes('Invalid password')) {
          throw new Error('Incorrect password. Please check your password and try again.');
        } else if (errorMessage.includes('Store not found')) {
          throw new Error('Store not found. Please check your email address.');
        } else {
          throw new Error(errorMessage);
        }
      }
      
      const result = await response.json();
      console.log('Store login successful');
      console.log('JWT Token received:', result.token);
      this.storeAuthData(result.token, result.user);
      
      return result;
    } catch (error) {
      console.error('Store login error:', error);
      throw new Error(error.message || 'Store login failed');
    }
  }

  /**
   * Admin login
   */
  async loginAdmin(email, password) {
    try {
      console.log('Attempting admin login at:', `${API_CONFIG.BASE_URL}/auth/admin/login`);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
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
      this.storeAuthData(result.token, result.user);
      
      return result;
    } catch (error) {
      console.error('Admin login error:', error);
      throw new Error(error.message || 'Admin login failed');
    }
  }


  /**
   * Store authentication data
   */
  storeAuthData(token, user) {
    try {
      localStorage.setItem(this.tokenKey, token);
      localStorage.setItem(this.userKey, JSON.stringify(user));
      console.log('Auth data stored successfully');
    } catch (error) {
      console.error('Error storing auth data:', error);
      throw new Error('Failed to store authentication data');
    }
  }

  /**
   * Get stored token
   */
  getToken() {
    try {
      return localStorage.getItem(this.tokenKey);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  /**
   * Get stored user data
   */
  getUser() {
    try {
      const userData = localStorage.getItem(this.userKey);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    try {
      const token = this.getToken();
      return token !== null;
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  }

  /**
   * Logout user
   */
  logout() {
    try {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
      console.log('User logged out successfully');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  /**
   * Get authorization header for API requests
   */
  getAuthHeader() {
    try {
      const token = this.getToken();
      return token ? { 'Authorization': `Bearer ${token}` } : {};
    } catch (error) {
      console.error('Error getting auth header:', error);
      return {};
    }
  }

  /**
   * Make authenticated API request
   */
  async authenticatedRequest(url, options = {}) {
    try {
      const authHeader = this.getAuthHeader();
      
      const requestOptions = {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...authHeader,
          ...options.headers,
        },
      };
      
      const response = await fetch(url, requestOptions);
      
      // If unauthorized, clear auth data
      if (response.status === 401) {
        this.logout();
        throw new Error('Session expired. Please login again.');
      }
      
      return response;
    } catch (error) {
      console.error('Authenticated request error:', error);
      throw error;
    }
  }
}

export default new JwtAuthService();
