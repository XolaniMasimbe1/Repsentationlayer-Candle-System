import API_CONFIG from './config';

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
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - create:', error);
      throw new Error('Failed to create retail store');
    }
  }

  // Read retail store by ID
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

  // Partial update retail store
  async partialUpdate(storeId, updates) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/update/${storeId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - partialUpdate:', error);
      throw new Error('Failed to update retail store');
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

  // Login retail store
  async login(loginData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - login:', error);
      throw new Error('Failed to login retail store');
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

  // Add contact to retail store
  async addContact(storeId, contactData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/${storeId}/contacts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - addContact:', error);
      throw new Error('Failed to add contact');
    }
  }

  // Update contact
  async updateContact(storeId, contactId, contactData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/${storeId}/contacts/${contactId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - updateContact:', error);
      throw new Error('Failed to update contact');
    }
  }

  // Delete contact
  async deleteContact(storeId, contactId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/store/${storeId}/contacts/${contactId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('RetailStore API Error - deleteContact:', error);
      throw new Error('Failed to delete contact');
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
}

export default new RetailStoreApi();