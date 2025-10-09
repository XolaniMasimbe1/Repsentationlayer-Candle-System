/**
 * Secure API Service for Candle System Mobile App
 * 
 * This service provides authenticated API calls that automatically include
 * session cookies and handle authentication errors.
 * 
 * Features:
 * - Automatic session cookie inclusion
 * - Authentication error handling
 * - Role-based request filtering
 * - Automatic logout on authentication failure
 */

import authService from './AuthService';
import API_CONFIG from './config';

class SecureApiService {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
  }

  /**
   * Make authenticated GET request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Object>} API response data
   */
  async get(endpoint, options = {}) {
    return this.request('GET', endpoint, null, options);
  }

  /**
   * Make authenticated POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Object>} API response data
   */
  async post(endpoint, data, options = {}) {
    return this.request('POST', endpoint, data, options);
  }

  /**
   * Make authenticated PUT request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Object>} API response data
   */
  async put(endpoint, data, options = {}) {
    return this.request('PUT', endpoint, data, options);
  }

  /**
   * Make authenticated DELETE request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Object>} API response data
   */
  async delete(endpoint, options = {}) {
    return this.request('DELETE', endpoint, null, options);
  }

  /**
   * Make authenticated request with role checking
   * @param {string} method - HTTP method
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Additional fetch options
   * @param {string} requiredRole - Required user role
   * @returns {Promise<Object>} API response data
   */
  async request(method, endpoint, data = null, options = {}, requiredRole = null) {
    try {
      // Check authentication
      const isAuthenticated = await authService.isAuthenticated();
      if (!isAuthenticated) {
        throw new Error('User not authenticated');
      }

      // Check role if required
      if (requiredRole) {
        const hasRole = await authService.hasRole(requiredRole);
        if (!hasRole) {
          throw new Error(`Access denied. Required role: ${requiredRole}`);
        }
      }

      // Get JWT token
      const token = await authService.getToken();
      if (!token) {
        throw new Error('No authentication token available');
      }

      // Prepare request
      const url = `${this.baseURL}${endpoint}`;
      const requestOptions = {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
          ...options.headers,
        },
        ...options,
      };

      // Add body for POST/PUT requests
      if (data && (method === 'POST' || method === 'PUT')) {
        requestOptions.body = JSON.stringify(data);
      }

      // Make request
      const response = await fetch(url, requestOptions);

      // Handle authentication errors
      if (response.status === 401) {
        await authService.logout();
        throw new Error('Session expired. Please login again.');
      }

      if (response.status === 403) {
        throw new Error('Access denied. Insufficient permissions.');
      }

      // Handle other errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // Return response data
      const responseData = await response.json();
      return responseData;

    } catch (error) {
      console.error(`SecureApiService ${method} error:`, error);
      throw error;
    }
  }

  /**
   * Test role-based access to specific endpoints
   * @param {string} role - User role to test
   * @returns {Promise<Object>} Test results
   */
  async testRoleAccess(role) {
    try {
      const endpoint = role === 'ADMIN' ? '/api/security/admin-only' :
                     role === 'DRIVER' ? '/api/security/driver-only' :
                     role === 'RETAIL_STORE' ? '/api/security/retail-only' :
                     '/api/security/user-info';

      const response = await this.get(endpoint);
      return {
        success: true,
        role,
        data: response,
        message: `Access granted for ${role} role`
      };
    } catch (error) {
      return {
        success: false,
        role,
        message: `Access denied for ${role} role: ${error.message}`
      };
    }
  }

  /**
   * Get user information
   * @returns {Promise<Object>} User data
   */
  async getUserInfo() {
    return this.get('/api/security/user-info');
  }

  /**
   * Test all role accesses
   * @returns {Promise<Object>} All role test results
   */
  async testAllRoleAccesses() {
    const roles = ['ADMIN', 'DRIVER', 'RETAIL_STORE'];
    const results = {};

    for (const role of roles) {
      results[role] = await this.testRoleAccess(role);
    }

    return results;
  }
}

// Create singleton instance
const secureApiService = new SecureApiService();
export default secureApiService;
