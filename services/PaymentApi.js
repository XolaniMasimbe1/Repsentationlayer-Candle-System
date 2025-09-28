/**
 * Payment API Service for Candle System
 * 
 * This service handles all payment-related API calls including:
 * - Creating payments
 * - Processing card payments
 * - Retrieving payment history
 * - Managing payment methods
 */
import { API_BASE_URL } from './config';

class PaymentApi {
  /**
   * Create a new payment
   * @param {Object} paymentData - Payment data including card details
   * @returns {Promise<Object>} Created payment object
   */
  static async createPayment(paymentData) {
    try {
      console.log('PaymentApi - Creating payment:', paymentData);
      
      // Prepare payment data for backend
      const backendPaymentData = {
        totalAmount: paymentData.totalAmount,
        paymentMethod: paymentData.paymentMethod
      };

      // Add card details if provided
      if (paymentData.cardNumber) {
        backendPaymentData.cardNumber = paymentData.cardNumber;
      }
      if (paymentData.nameOnCard) {
        backendPaymentData.nameOnCard = paymentData.nameOnCard;
      }
      if (paymentData.expiryDate) {
        backendPaymentData.expiryDate = paymentData.expiryDate;
      }
      if (paymentData.cvv) {
        backendPaymentData.cvv = paymentData.cvv;
      }
      if (paymentData.bank) {
        backendPaymentData.bank = paymentData.bank;
      }
      
      console.log('PaymentApi - Sending payment data to backend:', backendPaymentData);
      
      const response = await fetch(`${API_BASE_URL}/payment/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendPaymentData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('PaymentApi - Error response:', errorText);
        throw new Error(`Payment failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('PaymentApi - Payment created successfully:', result);
      return result;
    } catch (error) {
      console.error('PaymentApi - Error creating payment:', error);
      throw error;
    }
  }

  /**
   * Get payment by payment number
   * @param {string} paymentNumber - Payment number
   * @returns {Promise<Object>} Payment object
   */
  static async getPayment(paymentNumber) {
    try {
      console.log('PaymentApi - Getting payment:', paymentNumber);
      
      const response = await fetch(`${API_BASE_URL}/payment/read/${paymentNumber}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('PaymentApi - Error response:', errorText);
        throw new Error(`Failed to get payment: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('PaymentApi - Payment retrieved successfully:', result);
      return result;
    } catch (error) {
      console.error('PaymentApi - Error getting payment:', error);
      throw error;
    }
  }

  /**
   * Update payment
   * @param {Object} paymentData - Updated payment data
   * @returns {Promise<Object>} Updated payment object
   */
  static async updatePayment(paymentData) {
    try {
      console.log('PaymentApi - Updating payment:', paymentData);
      
      const response = await fetch(`${API_BASE_URL}/payment/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('PaymentApi - Error response:', errorText);
        throw new Error(`Failed to update payment: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('PaymentApi - Payment updated successfully:', result);
      return result;
    } catch (error) {
      console.error('PaymentApi - Error updating payment:', error);
      throw error;
    }
  }

  /**
   * Get all payments
   * @returns {Promise<Array>} Array of payment objects
   */
  static async getAllPayments() {
    try {
      console.log('PaymentApi - Getting all payments');
      
      const response = await fetch(`${API_BASE_URL}/payment/all`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('PaymentApi - Error response:', errorText);
        throw new Error(`Failed to get payments: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('PaymentApi - Payments retrieved successfully:', result);
      return result;
    } catch (error) {
      console.error('PaymentApi - Error getting payments:', error);
      throw error;
    }
  }

  /**
   * Process a card payment with validation
   * @param {Object} paymentData - Payment data including card details
   * @returns {Promise<Object>} Processed payment result
   */
  static async processCardPayment(paymentData) {
    try {
      console.log('PaymentApi - Processing card payment:', paymentData);
      
      // Validate payment data
      if (!paymentData.totalAmount || paymentData.totalAmount <= 0) {
        throw new Error('Invalid payment amount');
      }
      
      if (!paymentData.cardNumber || paymentData.cardNumber.length !== 16) {
        throw new Error('Invalid card number');
      }
      
      if (!paymentData.nameOnCard || paymentData.nameOnCard.length < 2) {
        throw new Error('Invalid name on card');
      }
      
      if (!paymentData.expiryDate || !/^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(paymentData.expiryDate)) {
        throw new Error('Invalid expiry date format');
      }
      
      if (!paymentData.cvv || paymentData.cvv.length !== 3) {
        throw new Error('Invalid CVV');
      }
      
      if (!paymentData.bank) {
        throw new Error('Bank selection is required');
      }

      // Create payment
      const result = await this.createPayment(paymentData);
      console.log('PaymentApi - Card payment processed successfully:', result);
      return result;
    } catch (error) {
      console.error('PaymentApi - Error processing card payment:', error);
      throw error;
    }
  }

  /**
   * Validate card details before processing
   * @param {Object} cardData - Card details to validate
   * @returns {Object} Validation result
   */
  static validateCardDetails(cardData) {
    const errors = {};

    // Validate card number
    if (!cardData.cardNumber || cardData.cardNumber.length !== 16) {
      errors.cardNumber = 'Card number must be 16 digits';
    }

    // Validate name on card
    if (!cardData.nameOnCard || cardData.nameOnCard.length < 2) {
      errors.nameOnCard = 'Name on card is required';
    }

    // Validate expiry date
    if (!cardData.expiryDate || !/^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(cardData.expiryDate)) {
      errors.expiryDate = 'Expiry date must be in MM/YY format';
    }

    // Validate CVV
    if (!cardData.cvv || cardData.cvv.length !== 3) {
      errors.cvv = 'CVV must be 3 digits';
    }

    // Validate bank
    if (!cardData.bank) {
      errors.bank = 'Bank selection is required';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

export default PaymentApi;