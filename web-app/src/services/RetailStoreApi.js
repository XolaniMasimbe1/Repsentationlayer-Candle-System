import API_CONFIG from './config';

class RetailStoreApi {


  // Update retail store
  async update(retailStoreData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(retailStoreData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - update:', error);
      throw new Error('Failed to update retail store');
    }
  }

  // Partial update retail store (with authentication)
  async partialUpdate(storeId, updateData) {
    try {
      // Get JWT token from localStorage
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/update/${storeId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify(updateData),
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication required. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - partialUpdate:', error);
      throw new Error('Failed to partially update retail store');
    }
  }


  // Get retail store by ID (with authentication)
  async read(storeId) {
    try {
      // Get JWT token from localStorage
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/read/${storeId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication required. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - read:', error);
      throw new Error('Failed to fetch retail store');
    }
  }

  // Get all retail stores
  async getAll() {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/all`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - getAll:', error);
      throw new Error('Failed to fetch retail stores');
    }
  }

  // Register new retail store
  async register(retailStoreData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(retailStoreData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - register:', error);
      throw new Error('Failed to register retail store');
    }
  }


  // Get provinces
  async getProvinces() {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/provinces`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - getProvinces:', error);
      throw new Error('Failed to fetch provinces');
    }
  }




  // Block retail store account
  async blockRetailStore(storeId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/block/${storeId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - blockRetailStore:', error);
      throw new Error('Failed to block retail store: ' + error.message);
    }
  }

  // Unblock retail store account
  async unblockRetailStore(storeId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/unblock/${storeId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - unblockRetailStore:', error);
      throw new Error('Failed to unblock retail store: ' + error.message);
    }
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
      
      const result = await response.json();
      console.log('Registration successful:', result);
      
      return result;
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