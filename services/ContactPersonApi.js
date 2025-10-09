/**
 * Contact Person API Service for Candle System
 * 
 * This service handles all contact person-related API calls including:
 * - Creating contact persons
 * - Retrieving contact person information
 * - Updating contact person details
 * - Managing contact person data
 */
import { API_BASE_URL } from './config';

class ContactPersonApi {
  /**
   * Create a new contact person
   * @param {Object} contactPersonData - Contact person data
   * @returns {Promise<Object>} Created contact person object
   */
  static async createContactPerson(contactPersonData) {
    try {
      console.log('ContactPersonApi - Creating contact person:', contactPersonData);
      
      const response = await fetch(`${API_BASE_URL}/contact-persons/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactPersonData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('ContactPersonApi - Error response:', errorText);
        throw new Error(`Contact person creation failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('ContactPersonApi - Contact person created successfully:', result);
      return result;
    } catch (error) {
      console.error('ContactPersonApi - Error creating contact person:', error);
      throw error;
    }
  }

  /**
   * Get contact person by ID
   * @param {string} contactPersonId - Contact person ID
   * @returns {Promise<Object>} Contact person object
   */
  static async getContactPerson(contactPersonId) {
    try {
      console.log('ContactPersonApi - Getting contact person:', contactPersonId);
      
      const response = await fetch(`${API_BASE_URL}/contact-persons/read/${contactPersonId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('ContactPersonApi - Error response:', errorText);
        throw new Error(`Failed to get contact person: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('ContactPersonApi - Contact person retrieved successfully:', result);
      return result;
    } catch (error) {
      console.error('ContactPersonApi - Error getting contact person:', error);
      throw error;
    }
  }

  /**
   * Update contact person
   * @param {Object} contactPersonData - Updated contact person data
   * @returns {Promise<Object>} Updated contact person object
   */
  static async updateContactPerson(contactPersonData) {
    try {
      console.log('ContactPersonApi - Updating contact person:', contactPersonData);
      
      const response = await fetch(`${API_BASE_URL}/contact-persons/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactPersonData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('ContactPersonApi - Error response:', errorText);
        throw new Error(`Failed to update contact person: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('ContactPersonApi - Contact person updated successfully:', result);
      return result;
    } catch (error) {
      console.error('ContactPersonApi - Error updating contact person:', error);
      throw error;
    }
  }

  /**
   * Get all contact persons
   * @returns {Promise<Array>} Array of contact person objects
   */
  static async getAllContactPersons() {
    try {
      console.log('ContactPersonApi - Getting all contact persons');
      
      const response = await fetch(`${API_BASE_URL}/contact-persons/all`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('ContactPersonApi - Error response:', errorText);
        throw new Error(`Failed to get contact persons: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('ContactPersonApi - Contact persons retrieved successfully:', result);
      return result;
    } catch (error) {
      console.error('ContactPersonApi - Error getting contact persons:', error);
      throw error;
    }
  }

  /**
   * Validate contact person data
   * @param {Object} contactPersonData - Contact person data to validate
   * @returns {Object} Validation result
   */
  static validateContactPersonData(contactPersonData) {
    const errors = {};

    // Validate first name
    if (!contactPersonData.firstName || contactPersonData.firstName.trim().length < 2) {
      errors.firstName = 'First name is required and must be at least 2 characters';
    }

    // Validate last name
    if (!contactPersonData.lastName || contactPersonData.lastName.trim().length < 2) {
      errors.lastName = 'Last name is required and must be at least 2 characters';
    }

    // Validate email address
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!contactPersonData.emailAddress || !emailRegex.test(contactPersonData.emailAddress)) {
      errors.emailAddress = 'Valid email address is required';
    }

    // Validate cell phone number
    const phoneRegex = /^(\+27|0)[0-9]{9}$/;
    if (!contactPersonData.cellPhoneNumber || !phoneRegex.test(contactPersonData.cellPhoneNumber)) {
      errors.cellPhoneNumber = 'Valid South African cell phone number is required';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

export default ContactPersonApi;
