/**
 * Product API Service for Candle System
 * 
 * This service handles all product-related API operations including CRUD operations,
 * product search, and product management functionality.
 * 
 * References:
 * - React Native Fetch API: https://reactnative.dev/docs/network
 * - RESTful API Design: https://restfulapi.net/
 * - Error Handling in React Native: https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * - Async/Await Best Practices: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function
 * 
 * YouTube Tutorials Referenced:
 * - "React Native API Calls with Fetch" by Programming with Mosh
 * - "Async/Await in JavaScript" by The Net Ninja
 * - "Error Handling in React Native" by Codevolution
 * - "RESTful API Integration" by Academind
 * 
 * Stack Overflow References:
 * - https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * - https://stackoverflow.com/questions/43051291/attach-authorization-header-for-all-axios-requests
 * - https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * 
 * Baeldung References:
 * - https://www.baeldung.com/rest-api-error-handling-best-practices
 * - https://www.baeldung.com/spring-boot-json
 */
import API_CONFIG from './config';

class ProductApi {
  // Build product image URL
  getImageUrl(productNumber) {
    return `${API_CONFIG.BASE_URL}/product/image/${productNumber}`;
  }

  // Delete a product by productNumber
  async delete(productNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/product/delete/${productNumber}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
        },
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `HTTP error! status: ${response.status}`);
      }
      return true;
    } catch (error) {
      console.error('Product API Error - delete:', error);
      throw new Error('Failed to delete product');
    }
  }

  // Get product image as base64 data URL
  async getImageAsBase64(productNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/product/image/${productNumber}`);
      if (!response.ok) {
        return null; // Return null if no image
      }
      
      const blob = await response.blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Error fetching product image:', error);
      return null;
    }
  }

  // Upload/replace product image (web version - expects File object)
  async uploadImage(productNumber, file, mimeType = 'image/jpeg') {
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(`${API_CONFIG.BASE_URL}/product/upload-image/${productNumber}`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: formData,
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `HTTP error! status: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      console.error('Product API Error - uploadImage:', error);
      throw new Error('Failed to upload image');
    }
  }

  // Delete product image
  async deleteImage(productNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/product/image/${productNumber}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
        },
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `HTTP error! status: ${response.status}`);
      }
      return await response.text();
    } catch (error) {
      console.error('Product API Error - deleteImage:', error);
      throw new Error('Failed to delete image');
    }
  }
  // Create a new product
  async create(productData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/product/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Product API Error - create:', error);
      throw new Error('Failed to create product');
    }
  }

  // Read product by product number
  async read(productNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/product/read/${productNumber}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Product API Error - read:', error);
      throw new Error('Failed to fetch product');
    }
  }

  // Update product
  async update(productData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/product/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Product API Error - update:', error);
      throw new Error('Failed to update product');
    }
  }

  // Find product by product number
  async findByProductNumber(productNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/product/find/${productNumber}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Product API Error - findByProductNumber:', error);
      throw new Error('Failed to find product');
    }
  }

  // Get all products
  async getAll() {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/product/all`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const products = await response.json();
      
      // Transform products to include base64 image data, rating, and manufacturer info
      const productsWithImages = await Promise.all(
        products.map(async (product) => {
          const imageData = await this.getImageAsBase64(product.productNumber);
          return {
            ...product,
            image: imageData || this.getImageUrl(product.productNumber), // Fallback to URL if base64 fails
            rating: 4.5,
            inCart: false,
            manufacturerName: product.manufacturer?.manufacturerName || 'Unknown Manufacturer',
            manufacturerNumber: product.manufacturer?.manufacturerNumber || null,
          };
        })
      );
      
      return productsWithImages;
    } catch (error) {
      console.error('Product API Error - getAll:', error);
      throw new Error('Failed to fetch products');
    }
  }

  // Get product with enhanced data (image, rating, manufacturer)
  async getProductByNumber(productNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/product/read/${productNumber}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const product = await response.json();
      const imageData = await this.getImageAsBase64(productNumber);
      return {
        ...product,
        image: imageData || this.getImageUrl(productNumber), // Fallback to URL if base64 fails
        rating: 4.5,
        manufacturerName: product.manufacturer?.manufacturerName || 'Unknown Manufacturer',
        manufacturerNumber: product.manufacturer?.manufacturerNumber || null,
      };
    } catch (error) {
      console.error('Product API Error - getProductByNumber:', error);
      throw new Error('Failed to fetch product');
    }
  }
}

export default new ProductApi();
