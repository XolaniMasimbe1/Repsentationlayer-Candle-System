/**
 * Retail Store API Service for Candle System
 * 
 * This service handles all retail store-related API operations including CRUD operations,
 * store authentication, and store management functionality.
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
import AsyncStorage from '@react-native-async-storage/async-storage';

async function getAuthHeader() {
  try {
    // Try React Native AsyncStorage (mobile)
    const token = await AsyncStorage.getItem('jwt_token');
    if (token) return { 'Authorization': `Bearer ${token}` };
  } catch (_) {}
  try {
    // Fallback to browser localStorage (web during dev)
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('jwt_token') : null;
    if (token) return { 'Authorization': `Bearer ${token}` };
  } catch (_) {}
  return {};
}
import { Province, getProvinceDisplayName, getProvinceOptions } from './enums';

class RetailStoreApi {
  // Create a new retail store
  async create(retailStoreData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(retailStoreData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - create:', error);
      throw new Error(error.message || 'Failed to create retail store');
    }
  }

  // Read retail store by store ID
  async read(storeId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/read/${storeId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - read:', error);
      throw new Error('Failed to fetch retail store');
    }
  }

  // Read retail store by store ID (alternative endpoint)
  async readById(storeId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/read/id/${storeId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - readById:', error);
      throw new Error('Failed to fetch retail store by ID');
    }
  }

  // Read retail store by store number
  async readByStoreNumber(storeNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/read/${storeNumber}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - readByStoreNumber:', error);
      throw new Error('Failed to fetch retail store by store number');
    }
  }

  // Read retail store by user ID
  async readByUserId(userId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/read/user/${userId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - readByUserId:', error);
      throw new Error('Failed to fetch retail store by user ID');
    }
  }

  // Test backend connectivity
  async testConnection() {
    try {
      console.log('Testing backend connectivity...');
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/all`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      console.log('Backend connectivity test - Status:', response.status);
      return response.ok;
    } catch (error) {
      console.error('Backend connectivity test failed:', error);
      return false;
    }
  }

  // Update retail store
  async update(retailStoreData) {
    try {
      const url = `${API_CONFIG.BASE_URL}/store/update`;
      const token = await AsyncStorage.getItem('jwt_token');
      console.log('jwt_token:', token);
      const auth = await getAuthHeader();
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...auth },
        body: JSON.stringify(retailStoreData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - update:', error);
      throw new Error(`Failed to update retail store: ${error.message}`);
    }
  }

  // Partial update method for updating specific fields only
  async partialUpdate(storeId, updateData) {
    try {
      const url = `${API_CONFIG.BASE_URL}/store/update/${storeId}`;
      const token = await AsyncStorage.getItem('jwt_token');
      console.log('jwt_token:', token);
      const auth = await getAuthHeader();
      const response = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...auth },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - partialUpdate:', error);
      throw new Error(`Failed to partially update retail store: ${error.message}`);
    }
  }

  // Get all retail stores
  async getAll() {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/all`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const stores = await response.json();
      
      // Transform stores to include display names and enhanced data
      return stores.map(store => ({
        ...store,
        address: store.address ? {
          ...store.address,
          provinceDisplayName: getProvinceDisplayName(store.address.province),
          fullAddress: this.formatFullAddress(store.address),
        } : null,
        contacts: store.contacts ? store.contacts.map(contact => ({
          ...contact,
          fullName: `${contact.firstName} ${contact.lastName}`,
          createdAtFormatted: contact.createdAt ? 
            new Date(contact.createdAt).toLocaleDateString() : null,
          updatedAtFormatted: contact.updatedAt ? 
            new Date(contact.updatedAt).toLocaleDateString() : null,
        })) : [],
        contactCount: store.contacts ? store.contacts.length : 0,
        hasAddress: !!store.address,
        hasContacts: store.contacts && store.contacts.length > 0,
      }));
    } catch (error) {
      console.error('RetailStore API Error - getAll:', error);
      throw new Error('Failed to fetch retail stores');
    }
  }

  // Register a new retail store
  async register(storeData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(storeData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Registration failed');
      }
      
      const result = await response.json();

      // Auto-login after successful registration to obtain JWT
      try {
        await this.login({
          email: storeData.storeEmail,
          password: storeData.passwordHash
        });
      } catch (autoLoginErr) {
        console.warn('Auto-login after register failed:', autoLoginErr);
      }

      return result;
    } catch (error) {
      console.error('RetailStore API Error - register:', error);
      throw new Error(error.message || 'Registration failed');
    }
  }

  // Login retail store (JWT version)
  async login(loginData) {
    try {
      console.log('Attempting JWT login at:', `${API_CONFIG.BASE_URL}/auth/store/login`);
      console.log('Login data:', loginData);
      
      // Convert to JWT format
      const jwtLoginData = {
        email: loginData.storeEmail || loginData.email,
        password: loginData.passwordHash || loginData.password
      };
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/store/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jwtLoginData),
      });
      
      console.log('Login response status:', response.status);
      console.log('Login response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        let rawText = '';
        let errMsg = '';
        try {
          rawText = await response.text();
          try {
            const errorData = JSON.parse(rawText);
            errMsg = (errorData && (errorData.error || errorData.message)) || '';
          } catch {
            errMsg = rawText;
          }
        } catch {
          // ignore
        }

        const errLower = (errMsg || '').toLowerCase();

        // Specific mappings
        if (response.status === 403 || errLower.includes('blocked')) {
          throw new Error('Account is blocked. Please contact administrator.');
        }
        if (errLower.includes('invalid password') || errLower.includes('wrong password')) {
          throw new Error('Incorrect password. Please check your password and try again');
        }
        if (response.status === 404 || errLower.includes('store not found') || errLower.includes('email not found') || errLower.includes('not found')) {
          throw new Error('Email does not exist');
        }
        if (response.status === 400 || errLower.includes('invalid credentials') || errLower.includes('credentials')) {
          throw new Error('Wrong email or password');
        }

        // Default
        throw new Error('Login failed. Please check your email and password.');
      }
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const htmlContent = await response.text();
        console.error('Backend returned HTML instead of JSON:', htmlContent.substring(0, 200));
        throw new Error('Backend returned HTML instead of JSON. Check if login endpoints are accessible.');
      }
      
      const result = await response.json();
      console.log('Login successful:', result);

      // Persist JWT for subsequent authorized requests
      try {
        const token = result.token || result.accessToken || '';
        if (token) {
          await AsyncStorage.setItem('jwt_token', token);
        }
      } catch (persistErr) {
        console.warn('Failed to persist JWT token:', persistErr);
      }

      return result;
    } catch (error) {
      console.error('RetailStore API Error - login:', error);
      if (error.message.includes('JSON Parse error')) {
        throw new Error('Backend returned invalid JSON. Check if login endpoints are properly configured.');
      }
      throw new Error(error.message || 'Login failed');
    }
  }

  // Format full address string
  formatFullAddress(address) {
    if (!address) return '';
    
    const parts = [
      address.streetNumber,
      address.streetName,
      address.suburb,
      address.city,
      address.province,
      address.postalCode,
      address.country
    ].filter(part => part && part.trim() !== '');
    
    return parts.join(', ');
  }

  // Get province options for UI
  getProvinceOptions() {
    return getProvinceOptions();
  }

  // Validate store data
  validateStoreData(storeData) {
    const errors = [];
    
    if (!storeData.storeName || storeData.storeName.trim() === '') {
      errors.push('Store name is required');
    }
    
    if (!storeData.storeEmail || storeData.storeEmail.trim() === '') {
      errors.push('Store email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storeData.storeEmail)) {
      errors.push('Invalid email format');
    }
    
    if (!storeData.passwordHash || storeData.passwordHash.trim() === '') {
      errors.push('Password is required');
    }
    
    // Validate address if provided
    if (storeData.address) {
      if (!storeData.address.streetNumber || storeData.address.streetNumber.trim() === '') {
        errors.push('Street number is required');
      }
      
      if (!storeData.address.streetName || storeData.address.streetName.trim() === '') {
        errors.push('Street name is required');
      }
      
      if (!storeData.address.city || storeData.address.city.trim() === '') {
        errors.push('City is required');
      }
      
      if (!storeData.address.province || storeData.address.province.trim() === '') {
        errors.push('Province is required');
      } else if (!Object.values(Province).includes(storeData.address.province)) {
        errors.push('Invalid province');
      }
      
      if (!storeData.address.postalCode || storeData.address.postalCode.trim() === '') {
        errors.push('Postal code is required');
      }
    }
    
    // Validate contacts if provided (handle both 'contacts' and 'contactPersons' fields)
    const contacts = storeData.contacts || storeData.contactPersons || [];
    if (contacts && contacts.length > 0) {
      contacts.forEach((contact, index) => {
        if (!contact.firstName || contact.firstName.trim() === '') {
          errors.push(`Contact ${index + 1}: First name is required`);
        }
        
        if (!contact.lastName || contact.lastName.trim() === '') {
          errors.push(`Contact ${index + 1}: Last name is required`);
        }
        
        const email = contact.email || contact.emailAddress;
        const phone = contact.phone || contact.cellPhoneNumber;
        
        if (!email || email.trim() === '') {
          errors.push(`Contact ${index + 1}: Email is required`);
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errors.push(`Contact ${index + 1}: Invalid email format`);
        }
        
        if (!phone || phone.trim() === '') {
          errors.push(`Contact ${index + 1}: Phone is required`);
        }
      });
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  // Create store with complete data (address + contacts)
  async createCompleteStore(storeData) {
    try {
      console.log('Attempting to register store at:', `${API_CONFIG.BASE_URL}/store/register`);
      console.log('Store data being sent:', storeData);
      
      // Transform the data to match backend expectations
      const transformedData = {
        storeName: storeData.storeName,
        storeEmail: storeData.storeEmail,
        passwordHash: storeData.passwordHash,
        address: storeData.address,
        contactPersons: (storeData.contacts || storeData.contactPersons || []).map(contact => ({
          firstName: contact.firstName,
          lastName: contact.lastName,
          emailAddress: contact.email || contact.emailAddress,
          cellPhoneNumber: contact.phone || contact.cellPhoneNumber
        }))
      };
      
      console.log('Transformed data:', transformedData);
      
      // Validate the complete store data
      const validation = this.validateStoreData(transformedData);
      if (!validation.isValid) {
        throw new Error('Validation failed: ' + validation.errors.join(', '));
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/store/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transformedData),
      });
      
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response body:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          errorData = { message: errorText };
        }
        
        // Handle specific error cases
        if (response.status === 400) {
          throw new Error('Invalid registration data. Please check all fields.');
        } else if (response.status === 409) {
          throw new Error('Store email already exists. Please use a different email.');
        } else if (response.status === 401) {
          throw new Error('Registration endpoint is not accessible. Please contact support.');
        } else {
          throw new Error(errorData.message || `Registration failed with status ${response.status}`);
        }
      }
      
      // Success: parse result
      const result = await response.json();
      console.log('Registration successful:', result);
      
      // Auto-login after successful registration to obtain JWT
      try {
        await this.login({
          email: transformedData.storeEmail,
          password: transformedData.passwordHash,
        });
      } catch (autoLoginErr) {
        console.warn('Auto-login after createCompleteStore failed:', autoLoginErr);
      }

      // Return enhanced result with display names
      return {
        ...result,
        address: result.address ? {
          ...result.address,
          provinceDisplayName: getProvinceDisplayName(result.address.province),
          fullAddress: this.formatFullAddress(result.address),
        } : null,
        contacts: result.contacts ? result.contacts.map(contact => ({
          ...contact,
          fullName: `${contact.firstName} ${contact.lastName}`,
        })) : [],
      };
    } catch (error) {
      console.error('RetailStore API Error - createCompleteStore:', error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Network error: Unable to connect to backend server. Please check if the server is running.');
      }
      throw new Error(error.message || 'Failed to create complete store');
    }
  }

  
}

export default new RetailStoreApi();
