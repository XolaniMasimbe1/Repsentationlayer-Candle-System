/**
 * Address API Service for Candle System
 * 
 * This service handles all address-related API calls including:
 * - Creating addresses
 * - Retrieving address information
 * - Updating address details
 * - Managing address data
 */
import { API_BASE_URL } from './config';

class AddressApi {
  /**
   * Create a new address
   * @param {Object} addressData - Address data
   * @returns {Promise<Object>} Created address object
   */
  static async createAddress(addressData) {
    try {
      console.log('AddressApi - Creating address:', addressData);
      
      const response = await fetch(`${API_BASE_URL}/addresses/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(addressData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('AddressApi - Error response:', errorText);
        throw new Error(`Address creation failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('AddressApi - Address created successfully:', result);
      return result;
    } catch (error) {
      console.error('AddressApi - Error creating address:', error);
      throw error;
    }
  }

  /**
   * Get address by ID
   * @param {string} addressId - Address ID
   * @returns {Promise<Object>} Address object
   */
  static async getAddress(addressId) {
    try {
      console.log('AddressApi - Getting address:', addressId);
      
      const response = await fetch(`${API_BASE_URL}/addresses/read/${addressId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('AddressApi - Error response:', errorText);
        throw new Error(`Failed to get address: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('AddressApi - Address retrieved successfully:', result);
      return result;
    } catch (error) {
      console.error('AddressApi - Error getting address:', error);
      throw error;
    }
  }

  /**
   * Update address
   * @param {Object} addressData - Updated address data
   * @returns {Promise<Object>} Updated address object
   */
  static async updateAddress(addressData) {
    try {
      console.log('AddressApi - Updating address:', addressData);
      
      const response = await fetch(`${API_BASE_URL}/addresses/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(addressData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('AddressApi - Error response:', errorText);
        throw new Error(`Failed to update address: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('AddressApi - Address updated successfully:', result);
      return result;
    } catch (error) {
      console.error('AddressApi - Error updating address:', error);
      throw error;
    }
  }

  /**
   * Get all addresses
   * @returns {Promise<Array>} Array of address objects
   */
  static async getAllAddresses() {
    try {
      console.log('AddressApi - Getting all addresses');
      
      const response = await fetch(`${API_BASE_URL}/addresses/all`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('AddressApi - Error response:', errorText);
        throw new Error(`Failed to get addresses: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('AddressApi - Addresses retrieved successfully:', result);
      return result;
    } catch (error) {
      console.error('AddressApi - Error getting addresses:', error);
      throw error;
    }
  }

  /**
   * Validate address data
   * @param {Object} addressData - Address data to validate
   * @returns {Object} Validation result
   */
  static validateAddressData(addressData) {
    const errors = {};

    // Validate street number
    if (!addressData.streetNumber || addressData.streetNumber.trim().length < 1) {
      errors.streetNumber = 'Street number is required';
    }

    // Validate street name
    if (!addressData.streetName || addressData.streetName.trim().length < 2) {
      errors.streetName = 'Street name is required and must be at least 2 characters';
    }

    // Validate suburb
    if (!addressData.suburb || addressData.suburb.trim().length < 2) {
      errors.suburb = 'Suburb is required and must be at least 2 characters';
    }

    // Validate city
    if (!addressData.city || addressData.city.trim().length < 2) {
      errors.city = 'City is required and must be at least 2 characters';
    }

    // Validate postal code
    const postalCodeRegex = /^[0-9]{4}$/;
    if (!addressData.postalCode || !postalCodeRegex.test(addressData.postalCode)) {
      errors.postalCode = 'Valid South African postal code (4 digits) is required';
    }

    // Validate province
    if (!addressData.province) {
      errors.province = 'Province selection is required';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

export default AddressApi;
