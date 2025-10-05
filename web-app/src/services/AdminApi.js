import API_CONFIG from './config';

class AdminApi {
  // Create a new admin
  async create(adminData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - create:', error);
      throw new Error('Failed to create admin');
    }
  }

  // Read admin by ID
  async read(adminId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/read/${adminId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - read:', error);
      throw new Error('Failed to fetch admin');
    }
  }

  // Update admin
  async update(adminData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - update:', error);
      throw new Error('Failed to update admin');
    }
  }

  // Delete admin
  async delete(adminId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/delete/${adminId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.text();
    } catch (error) {
      console.error('Admin API Error - delete:', error);
      throw new Error('Failed to delete admin');
    }
  }

  // Get all admins
  async getAll() {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/all`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - getAll:', error);
      throw new Error('Failed to fetch admins');
    }
  }

  // Find admin by username
  async findByUsername(username) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/find/username/${username}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - findByUsername:', error);
      throw new Error('Failed to find admin by username');
    }
  }

  // Find admin by email
  async findByEmail(email) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/find/email/${email}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - findByEmail:', error);
      throw new Error('Failed to find admin by email');
    }
  }

  // Register new admin
  async register(adminData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - register:', error);
      throw new Error('Failed to register admin');
    }
  }

  // Login admin
  async login(loginData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });
      
      if (!response.ok) {
        // Try to get error message from response
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (parseError) {
          // If response is not JSON, try to get text
          try {
            const errorText = await response.text();
            errorMessage = errorText || errorMessage;
          } catch (textError) {
            // Use default error message
          }
        }
        throw new Error(errorMessage);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Admin API Error - login:', error);
      throw new Error('Failed to login admin: ' + error.message);
    }
  }

  // Update admin password
  async updatePassword(adminData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/update-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || `HTTP error! status: ${response.status}`);
      }
      
      return await response.text();
    } catch (error) {
      console.error('Admin API Error - updatePassword:', error);
      throw new Error('Failed to update admin password');
    }
  }

  // Block admin account
  async blockAdmin(adminId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/block/${adminId}`, {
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
      console.error('Admin API Error - blockAdmin:', error);
      throw new Error('Failed to block admin: ' + error.message);
    }
  }

  // Unblock admin account
  async unblockAdmin(adminId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/unblock/${adminId}`, {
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
      console.error('Admin API Error - unblockAdmin:', error);
      throw new Error('Failed to unblock admin: ' + error.message);
    }
  }
}

export default new AdminApi();