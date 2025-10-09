/**
 * JWT Authentication Service for Mobile App
 * Handles login, token storage, and authentication state
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_CONFIG from './config';

class AuthService {
  constructor() {
    this.tokenKey = 'jwt_token';
    this.userKey = 'user_data';
  }

  /**
   * Login with email and password
   * Tries both Admin and RetailStore authentication
   */
  async login(email, password) {
    try {
      console.log('Attempting JWT login at:', `${API_CONFIG.BASE_URL}/auth/login`);
      console.log('Login data:', { email, password: '***' });
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/store/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      console.log('Login response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Login error response:', errorData);
        const errorMessage = errorData.error || 'Login failed';
        
        // Handle specific error messages
        if (errorMessage.includes('Account is blocked')) {
          throw new Error('Your account has been blocked. Please contact administrator.');
        } else if (errorMessage.includes('Invalid password')) {
          throw new Error('Incorrect password. Please check your password and try again.');
        } else if (errorMessage.includes('Store not found')) {
          throw new Error('Store not found. Please check your email address.');
        } else {
          throw new Error(errorMessage);
        }
      }
      
      const result = await response.json();
      console.log('Login successful');
      console.log('JWT Token received:', result.token);
      
      // Store token and user data
      await this.storeAuthData(result.token, result.user);
      
      return result;
    } catch (error) {
      console.error('AuthService login error:', error);
      throw new Error(error.message || 'Login failed');
    }
  }



  /**
   * Store authentication data
   */
  async storeAuthData(token, user) {
    try {
      await AsyncStorage.setItem(this.tokenKey, token);
      await AsyncStorage.setItem(this.userKey, JSON.stringify(user));
      console.log('Auth data stored successfully');
    } catch (error) {
      console.error('Error storing auth data:', error);
      throw new Error('Failed to store authentication data');
    }
  }

  /**
   * Get stored token
   */
  async getToken() {
    try {
      return await AsyncStorage.getItem(this.tokenKey);
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  /**
   * Get stored user data
   */
  async getUser() {
    try {
      const userData = await AsyncStorage.getItem(this.userKey);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated() {
    try {
      const token = await this.getToken();
      return token !== null;
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  }

  /**
   * Logout user
   */
  async logout() {
    try {
      await AsyncStorage.removeItem(this.tokenKey);
      await AsyncStorage.removeItem(this.userKey);
      console.log('User logged out successfully');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  /**
   * Get authorization header for API requests
   */
  async getAuthHeader() {
    try {
      const token = await this.getToken();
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
      const authHeader = await this.getAuthHeader();
      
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
        await this.logout();
        throw new Error('Session expired. Please login again.');
      }
      
      return response;
    } catch (error) {
      console.error('Authenticated request error:', error);
      throw error;
    }
  }
}

export default new AuthService();