/**
 * Authentication Service for Candle System Mobile App
 * 
 * This service handles authentication with the Spring Security backend,
 * including login, logout, token management, and role-based access.
 * 
 * Features:
 * - Form-based authentication with Spring Security
 * - Role-based access control (ADMIN, DRIVER, RETAIL_STORE)
 * - Session management with secure token storage
 * - Automatic token refresh and logout on expiration
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import API_CONFIG from '../services/config';

class AuthService {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.tokenKey = 'auth_token';
    this.userKey = 'user_data';
    this.roleKey = 'user_role';
  }

  /**
   * Login with Spring Security form-based authentication
   * @param {string} username - Username or email
   * @param {string} password - Password
   * @param {string} userType - Type of user (admin, driver, retail_store)
   * @returns {Promise<Object>} User data and authentication info
   */
  async login(username, password, userType = 'retail_store') {
    try {
      // Create form data for Spring Security
      const formData = new FormData();
      formData.append('username', username);
      formData.append('password', password);

      const response = await fetch(`${this.baseURL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
        credentials: 'include', // Important for session cookies
      });

      if (response.ok) {
        // Get user info from security endpoint
        const userInfo = await this.getCurrentUser();
        
        if (userInfo) {
          // Store authentication data
          await this.storeAuthData(userInfo);
          return {
            success: true,
            user: userInfo,
            role: userInfo.role,
            message: 'Login successful'
          };
        } else {
          throw new Error('Failed to get user information');
        }
      } else if (response.status === 401) {
        throw new Error('Invalid credentials');
      } else {
        throw new Error(`Login failed with status: ${response.status}`);
      }
    } catch (error) {
      console.error('AuthService login error:', error);
      throw error;
    }
  }

  /**
   * Get current authenticated user information
   * @returns {Promise<Object|null>} Current user data
   */
  async getCurrentUser() {
    try {
      const response = await fetch(`${this.baseURL}/api/security/user-info`, {
        method: 'GET',
        credentials: 'include',
      });

      if (response.ok) {
        const userData = await response.json();
        return {
          id: userData.name,
          username: userData.name,
          role: this.extractRole(userData.authorities),
          authorities: userData.authorities,
          authenticated: userData.authenticated
        };
      } else {
        return null;
      }
    } catch (error) {
      console.error('AuthService getCurrentUser error:', error);
      return null;
    }
  }

  /**
   * Extract role from authorities array
   * @param {Array} authorities - Array of authority objects
   * @returns {string} User role
   */
  extractRole(authorities) {
    if (!authorities || authorities.length === 0) return 'GUEST';
    
    const authority = authorities[0].authority;
    if (authority.includes('ADMIN')) return 'ADMIN';
    if (authority.includes('DRIVER')) return 'DRIVER';
    if (authority.includes('RETAIL_STORE')) return 'RETAIL_STORE';
    
    return 'GUEST';
  }

  /**
   * Store authentication data in AsyncStorage
   * @param {Object} userData - User data to store
   */
  async storeAuthData(userData) {
    try {
      await AsyncStorage.setItem(this.userKey, JSON.stringify(userData));
      await AsyncStorage.setItem(this.roleKey, userData.role);
      await AsyncStorage.setItem(this.tokenKey, 'authenticated'); // Session-based auth
    } catch (error) {
      console.error('AuthService storeAuthData error:', error);
    }
  }

  /**
   * Get stored authentication data
   * @returns {Promise<Object|null>} Stored user data
   */
  async getStoredAuthData() {
    try {
      const userData = await AsyncStorage.getItem(this.userKey);
      const role = await AsyncStorage.getItem(this.roleKey);
      const token = await AsyncStorage.getItem(this.tokenKey);
      
      if (userData && role && token) {
        return {
          ...JSON.parse(userData),
          role,
          token
        };
      }
      return null;
    } catch (error) {
      console.error('AuthService getStoredAuthData error:', error);
      return null;
    }
  }

  /**
   * Check if user is authenticated
   * @returns {Promise<boolean>} Authentication status
   */
  async isAuthenticated() {
    try {
      const authData = await this.getStoredAuthData();
      if (!authData) return false;

      // Verify with backend
      const currentUser = await this.getCurrentUser();
      return currentUser && currentUser.authenticated;
    } catch (error) {
      console.error('AuthService isAuthenticated error:', error);
      return false;
    }
  }

  /**
   * Check if user has specific role
   * @param {string} role - Role to check
   * @returns {Promise<boolean>} Role check result
   */
  async hasRole(role) {
    try {
      const authData = await this.getStoredAuthData();
      return authData && authData.role === role;
    } catch (error) {
      console.error('AuthService hasRole error:', error);
      return false;
    }
  }

  /**
   * Logout user and clear stored data
   * @returns {Promise<boolean>} Logout success status
   */
  async logout() {
    try {
      // Call backend logout endpoint
      await fetch(`${this.baseURL}/logout`, {
        method: 'POST',
        credentials: 'include',
      });

      // Clear stored data
      await AsyncStorage.multiRemove([this.tokenKey, this.userKey, this.roleKey]);
      
      return true;
    } catch (error) {
      console.error('AuthService logout error:', error);
      // Clear stored data even if backend call fails
      await AsyncStorage.multiRemove([this.tokenKey, this.userKey, this.roleKey]);
      return true;
    }
  }

  /**
   * Make authenticated API request
   * @param {string} url - API endpoint
   * @param {Object} options - Fetch options
   * @returns {Promise<Response>} API response
   */
  async authenticatedRequest(url, options = {}) {
    const isAuthenticated = await this.isAuthenticated();
    if (!isAuthenticated) {
      throw new Error('User not authenticated');
    }

    return fetch(url, {
      ...options,
      credentials: 'include', // Include session cookies
    });
  }

  /**
   * Test role-based access
   * @param {string} role - Required role
   * @returns {Promise<Object>} Access test result
   */
  async testRoleAccess(role) {
    try {
      const endpoint = role === 'ADMIN' ? '/api/security/admin-only' :
                     role === 'DRIVER' ? '/api/security/driver-only' :
                     role === 'RETAIL_STORE' ? '/api/security/retail-only' :
                     '/api/security/user-info';

      const response = await this.authenticatedRequest(`${this.baseURL}${endpoint}`);
      
      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          data,
          message: `Access granted for ${role} role`
        };
      } else {
        return {
          success: false,
          message: `Access denied for ${role} role`
        };
      }
    } catch (error) {
      console.error('AuthService testRoleAccess error:', error);
      return {
        success: false,
        message: `Error testing ${role} access: ${error.message}`
      };
    }
  }
}

// Create singleton instance
const authService = new AuthService();
export default authService;
