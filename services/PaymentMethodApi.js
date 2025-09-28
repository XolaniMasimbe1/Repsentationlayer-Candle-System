import API_CONFIG from './config';
import { PaymentType, getPaymentTypeDisplayName, getPaymentTypeOptions } from './enums';

class PaymentMethodApi {
  // Create a new payment method
  async create(paymentMethodData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/payment-method/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentMethodData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('PaymentMethod API Error - create:', error);
      throw new Error(error.message || 'Failed to create payment method');
    }
  }

  // Read payment method by ID
  async read(paymentMethodId) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/payment-method/read/${paymentMethodId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('PaymentMethod API Error - read:', error);
      throw new Error('Failed to fetch payment method');
    }
  }

  // Update payment method
  async update(paymentMethodData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/payment-method/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentMethodData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('PaymentMethod API Error - update:', error);
      throw new Error('Failed to update payment method');
    }
  }

  // Get all payment methods
  async getAll() {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/payment-method/all`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const paymentMethods = await response.json();
      
      // Transform payment methods to include display names
      return paymentMethods.map(paymentMethod => ({
        ...paymentMethod,
        typeDisplayName: getPaymentTypeDisplayName(paymentMethod.type),
        paymentDateFormatted: paymentMethod.paymentDate ? 
          new Date(paymentMethod.paymentDate).toLocaleDateString() : null,
      }));
    } catch (error) {
      console.error('PaymentMethod API Error - getAll:', error);
      throw new Error('Failed to fetch payment methods');
    }
  }

  // Create payment method with validation
  async createPaymentMethod(paymentMethodData) {
    try {
      // Validate payment type
      if (!Object.values(PaymentType).includes(paymentMethodData.type)) {
        throw new Error('Invalid payment type. Must be one of: ' + Object.values(PaymentType).join(', '));
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/payment-method/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentMethodData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      // Return enhanced result with display name
      return {
        ...result,
        typeDisplayName: getPaymentTypeDisplayName(result.type),
        paymentDateFormatted: result.paymentDate ? 
          new Date(result.paymentDate).toLocaleDateString() : null,
      };
    } catch (error) {
      console.error('PaymentMethod API Error - createPaymentMethod:', error);
      throw new Error(error.message || 'Failed to create payment method');
    }
  }

  // Get payment type options for UI
  getPaymentTypeOptions() {
    return getPaymentTypeOptions();
  }

  // Validate payment method data
  validatePaymentMethod(paymentMethodData) {
    const errors = [];
    
    if (!paymentMethodData.type) {
      errors.push('Payment type is required');
    } else if (!Object.values(PaymentType).includes(paymentMethodData.type)) {
      errors.push('Invalid payment type');
    }
    
    if (paymentMethodData.paymentDate && isNaN(new Date(paymentMethodData.paymentDate).getTime())) {
      errors.push('Invalid payment date format');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }
}

export default new PaymentMethodApi();
