/**
 * Forgot Password Service for Candle System Web App
 * 
 * This service handles forgot password functionality including:
 * - Sending OTP to email
 * - Verifying OTP
 * - Changing password
 * - Support for both admin and retail store users
 */

import API_CONFIG from './config';

class ForgotPasswordService {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
  }

  /**
   * Send OTP to email for password reset
   * @param {string} email - User's email address
   * @param {string} userType - Type of user ('store' or 'admin')
   * @returns {Promise<Object>} Response with success status
   */
  async sendOTP(email, userType = 'store') {
    try {
      const endpoint = userType === 'admin' 
        ? `/forgot-password/admin/verifyMail/${encodeURIComponent(email)}`
        : `/forgot-password/verifyMail/${encodeURIComponent(email)}`;

      const fullUrl = `${this.baseURL}${endpoint}`;
      console.log('ForgotPasswordService - Sending OTP request to:', fullUrl);
      console.log('ForgotPasswordService - Email:', email, 'UserType:', userType);

      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('ForgotPasswordService - Response status:', response.status);
      console.log('ForgotPasswordService - Response headers:', response.headers);

      if (response.ok) {
        const result = await response.text();
        console.log('ForgotPasswordService - Success response:', result);
        return {
          success: true,
          message: result,
          data: { email, userType }
        };
      } else {
        const errorText = await response.text();
        console.log('ForgotPasswordService - Error response:', errorText);
        throw new Error(errorText || `Failed to send OTP. Status: ${response.status}`);
      }
    } catch (error) {
      console.error('ForgotPasswordService sendOTP error:', error);
      throw error;
    }
  }

  /**
   * Verify OTP for password reset
   * @param {number} otp - OTP code
   * @param {string} email - User's email address
   * @param {string} userType - Type of user ('store' or 'admin')
   * @returns {Promise<Object>} Response with success status
   */
  async verifyOTP(otp, email, userType = 'store') {
    try {
      const endpoint = userType === 'admin'
        ? `/forgot-password/admin/verifyOtp/${otp}/${encodeURIComponent(email)}`
        : `/forgot-password/verifyOtp/${otp}/${encodeURIComponent(email)}`;

      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.text();
        return {
          success: true,
          message: result,
          data: { email, userType }
        };
      } else {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to verify OTP. Status: ${response.status}`);
      }
    } catch (error) {
      console.error('ForgotPasswordService verifyOTP error:', error);
      throw error;
    }
  }

  /**
   * Change password after OTP verification
   * @param {string} email - User's email address
   * @param {string} newPassword - New password
   * @param {string} confirmPassword - Confirm new password
   * @param {string} userType - Type of user ('store' or 'admin')
   * @returns {Promise<Object>} Response with success status
   */
  async changePassword(email, newPassword, confirmPassword, userType = 'store') {
    try {
      if (newPassword !== confirmPassword) {
        throw new Error('Passwords do not match');
      }

      const endpoint = userType === 'admin'
        ? `/forgot-password/admin/changePassword/${encodeURIComponent(email)}`
        : `/forgot-password/changePassword/${encodeURIComponent(email)}`;

      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          password: newPassword,
          confirmPassword: confirmPassword
        }),
      });

      if (response.ok) {
        const result = await response.text();
        return {
          success: true,
          message: result,
          data: { email, userType }
        };
      } else {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to change password. Status: ${response.status}`);
      }
    } catch (error) {
      console.error('ForgotPasswordService changePassword error:', error);
      throw error;
    }
  }

  /**
   * Complete forgot password flow
   * @param {string} email - User's email address
   * @param {number} otp - OTP code
   * @param {string} newPassword - New password
   * @param {string} confirmPassword - Confirm new password
   * @param {string} userType - Type of user ('store' or 'admin')
   * @returns {Promise<Object>} Response with success status
   */
  async resetPassword(email, otp, newPassword, confirmPassword, userType = 'store') {
    try {
      // Step 1: Verify OTP
      const otpResult = await this.verifyOTP(otp, email, userType);
      if (!otpResult.success) {
        throw new Error('OTP verification failed');
      }

      // Step 2: Change password
      const passwordResult = await this.changePassword(email, newPassword, confirmPassword, userType);
      if (!passwordResult.success) {
        throw new Error('Password change failed');
      }

      return {
        success: true,
        message: 'Password reset successfully',
        data: { email, userType }
      };
    } catch (error) {
      console.error('ForgotPasswordService resetPassword error:', error);
      throw error;
    }
  }
}

// Create singleton instance
const forgotPasswordService = new ForgotPasswordService();
export default forgotPasswordService;
