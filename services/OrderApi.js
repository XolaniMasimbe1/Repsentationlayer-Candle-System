/**
 * Order API Service for Candle System
 * 
 * This service handles all order-related API operations including CRUD operations
 * and complete order creation with all related entities.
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
import InvoiceApi from './InvoiceApi';
import DeliveryApi from './DeliveryApi';

class OrderApi {
  // Create a new order
  async create(orderData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Order API Error - create:', error);
      throw new Error(error.message || 'Failed to create order');
    }
  }

  // Create order with email notification
  async createWithEmailNotification(orderData) {
    try {
      console.log('Attempting to create order with email notification...');
      console.log('API URL:', `${API_CONFIG.BASE_URL}/order/create-with-email`);
      console.log('Order data:', JSON.stringify(orderData, null, 2));
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/create-with-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }
      
      const result = await response.json();
      console.log('Order created successfully with email notification:', result);
      return result;
    } catch (error) {
      console.error('Order API Error - createWithEmailNotification:', error);
      
      // If the email endpoint fails, fall back to regular order creation
      console.log('Falling back to regular order creation...');
      try {
        return await this.create(orderData);
      } catch (fallbackError) {
        console.error('Fallback order creation also failed:', fallbackError);
        throw new Error(`Failed to create order: ${error.message}. Fallback also failed: ${fallbackError.message}`);
      }
    }
  }

  // Read order by order number
  async read(orderNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/read/${orderNumber}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Order API Error - read:', error);
      throw new Error('Failed to fetch order');
    }
  }

  // Update order
  async update(orderData) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Order API Error - update:', error);
      throw new Error('Failed to update order');
    }
  }

  // Find order by order number
  async findByOrderNumber(orderNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/find/${orderNumber}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Order API Error - findByOrderNumber:', error);
      throw new Error('Failed to find order');
    }
  }

  // Get all orders
  async getAll() {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/all`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const orders = await response.json();
      
      // Transform orders to include enhanced data
      return orders.map(order => ({
        ...order,
        orderDateFormatted: order.orderDate ? 
          new Date(order.orderDate).toLocaleDateString() : null,
        orderItemsCount: order.orderItems ? order.orderItems.length : 0,
        totalOrderValue: this.calculateOrderTotal(order.orderItems),
        storeName: order.retailStore?.storeName || 'Unknown Store',
        storeEmail: order.retailStore?.storeEmail || '',
        deliveryStatus: order.delivery?.status || 'Pending',
        invoiceAmount: order.invoice?.totalAmount || 0,
        paymentStatus: order.payment ? 'Paid' : 'Pending',
        hasDelivery: !!order.delivery,
        hasInvoice: !!order.invoice,
        hasPayment: !!order.payment,
      }));
    } catch (error) {
      console.error('Order API Error - getAll:', error);
      throw new Error('Failed to fetch orders');
    }
  }

  // Get orders by store ID
  async getOrdersByStoreId(storeId) {
    try {
      console.log('OrderApi.getOrdersByStoreId called with storeId:', storeId);
      console.log('API URL:', `${API_CONFIG.BASE_URL}/order/store/${storeId}`);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/store/${storeId}`);
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const payload = await response.json();
      // Normalize payload to array
      let orders = Array.isArray(payload) ? payload : (payload ? [payload] : []);
      // Dedupe by orderNumber and sort by orderDate desc
      const seen = new Set();
      orders = orders.filter(o => {
        const key = o?.orderNumber;
        if (!key || seen.has(key)) return key && !seen.has(key);
        seen.add(key);
        return true;
      }).sort((a, b) => {
        const da = a?.orderDate ? new Date(a.orderDate).getTime() : 0;
        const db = b?.orderDate ? new Date(b.orderDate).getTime() : 0;
        return db - da;
      });
      console.log('Orders normalized count:', orders.length);
      return orders;
    } catch (error) {
      console.error('Order API Error - getOrdersByStoreId:', error);
      throw new Error('Failed to fetch orders by store');
    }
  }

  // Get order with product images
  async getOrderWithImages(orderNumber) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/with-images/${orderNumber}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Order API Error - getOrderWithImages:', error);
      throw new Error('Failed to fetch order with images');
    }
  }

  // Test endpoint to debug store orders
  async testStoreOrders(storeId) {
    try {
      console.log('Testing store orders for storeId:', storeId);
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/test/${storeId}`);
      const result = await response.text();
      console.log('Test result:', result);
      return result;
    } catch (error) {
      console.error('Test API Error:', error);
      throw error;
    }
  }

  // Test backend connectivity
  async testConnectivity() {
    try {
      console.log('Testing backend connectivity...');
      console.log('Base URL:', API_CONFIG.BASE_URL);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/test/connectivity`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        console.log('Backend connectivity test successful');
        return true;
      } else {
        console.log('Backend connectivity test failed with status:', response.status);
        return false;
      }
    } catch (error) {
      console.error('Backend connectivity test failed:', error);
      return false;
    }
  }

  // Update order status
  async updateOrderStatus(orderNumber, status) {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/order/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ orderNumber, orderStatus: status }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Order API Error - updateOrderStatus:', error);
      throw new Error('Failed to update order status');
    }
  }

  // Create complete order with all related entities (matches backend structure)
  async createCompleteOrder(orderData) {
    try {
      // Validate order items
      if (!orderData.orderItems || orderData.orderItems.length === 0) {
        throw new Error('No order items provided');
      }
      
      // Create delivery with ONLY the fields the backend accepts
      let delivery;
      try {
        const deliveryData = {
          status: 'Pending'
        };
        
        delivery = await DeliveryApi.create(deliveryData);
      } catch (deliveryError) {
        throw new Error(`Delivery creation failed: ${deliveryError.message}`);
      }

      // Create invoice with ONLY the fields the backend accepts
      const invoiceData = {
        totalAmount: orderData.totalAmount
      };
      
      const invoice = await InvoiceApi.create(invoiceData);

      // Ensure retailStore is a managed entity reference by sending ONLY the ID
      const storeId = orderData?.retailStore?.storeId || orderData?.retailStore?.id;
      if (!storeId) {
        throw new Error('Missing storeId for order retailStore');
      }

      // Create order with all related entities (matches backend Order entity structure)
      const completeOrderData = {
        orderStatus: 'Pending',
        retailStore: { storeId },
        orderItems: orderData.orderItems,
        delivery: delivery,
        invoice: invoice
        // Note: orderNumber and orderDate are auto-generated by backend
      };
      
      const order = await this.createWithEmailNotification(completeOrderData);
      
      return order;
    } catch (error) {
      console.error('Error creating complete order:', error);
      throw new Error('Failed to create complete order: ' + error.message);
    }
  }

  // Calculate total order value from order items
  calculateOrderTotal(orderItems) {
    if (!orderItems || !Array.isArray(orderItems)) return 0;
    
    return orderItems.reduce((total, item) => {
      return total + (item.quantity * item.unitPrice);
    }, 0);
  }

  // Get order status options
  getOrderStatusOptions() {
    return [
      { value: 'PENDING', label: 'Pending' },
      { value: 'CONFIRMED', label: 'Confirmed' },
      { value: 'PROCESSING', label: 'Processing' },
      { value: 'SHIPPED', label: 'Shipped' },
      { value: 'DELIVERED', label: 'Delivered' },
      { value: 'CANCELLED', label: 'Cancelled' },
      { value: 'REFUNDED', label: 'Refunded' }
    ];
  }

  // Validate order data
  validateOrderData(orderData) {
    const errors = [];
    
    if (!orderData.retailStore || !orderData.retailStore.storeId) {
      errors.push('Retail store is required');
    }
    
    if (!orderData.orderItems || !Array.isArray(orderData.orderItems) || orderData.orderItems.length === 0) {
      errors.push('At least one order item is required');
    } else {
      orderData.orderItems.forEach((item, index) => {
        if (!item.product || !item.product.productNumber) {
          errors.push(`Order item ${index + 1}: Product is required`);
        }
        
        if (!item.quantity || item.quantity <= 0) {
          errors.push(`Order item ${index + 1}: Valid quantity is required`);
        }
        
        if (!item.unitPrice || item.unitPrice <= 0) {
          errors.push(`Order item ${index + 1}: Valid unit price is required`);
        }
      });
    }
    
    if (orderData.totalAmount && orderData.totalAmount <= 0) {
      errors.push('Total amount must be greater than 0');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  // Create order with enhanced validation
  async createOrderWithValidation(orderData) {
    try {
      // Validate the order data
      const validation = this.validateOrderData(orderData);
      if (!validation.isValid) {
        throw new Error('Validation failed: ' + validation.errors.join(', '));
      }

      // Calculate total if not provided
      if (!orderData.totalAmount) {
        orderData.totalAmount = this.calculateOrderTotal(orderData.orderItems);
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/order/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      // Return enhanced result
      return {
        ...result,
        orderDateFormatted: result.orderDate ? 
          new Date(result.orderDate).toLocaleDateString() : null,
        orderItemsCount: result.orderItems ? result.orderItems.length : 0,
        totalOrderValue: this.calculateOrderTotal(result.orderItems),
        storeName: result.retailStore?.storeName || 'Unknown Store',
        deliveryStatus: result.delivery?.status || 'Pending',
        invoiceAmount: result.invoice?.totalAmount || 0,
        paymentStatus: result.payment ? 'Paid' : 'Pending',
      };
    } catch (error) {
      console.error('Order API Error - createOrderWithValidation:', error);
      throw new Error(error.message || 'Failed to create order with validation');
    }
  }

  // Get order summary for dashboard
  async getOrderSummary(storeId = null) {
    try {
      const orders = storeId ? 
        await this.getOrdersByStoreId(storeId) : 
        await this.getAll();
      
      const summary = {
        totalOrders: orders.length,
        pendingOrders: orders.filter(order => order.orderStatus === 'PENDING').length,
        confirmedOrders: orders.filter(order => order.orderStatus === 'CONFIRMED').length,
        processingOrders: orders.filter(order => order.orderStatus === 'PROCESSING').length,
        shippedOrders: orders.filter(order => order.orderStatus === 'SHIPPED').length,
        deliveredOrders: orders.filter(order => order.orderStatus === 'DELIVERED').length,
        cancelledOrders: orders.filter(order => order.orderStatus === 'CANCELLED').length,
        totalValue: orders.reduce((total, order) => total + (order.totalOrderValue || 0), 0),
        averageOrderValue: orders.length > 0 ? 
          orders.reduce((total, order) => total + (order.totalOrderValue || 0), 0) / orders.length : 0,
      };
      
      return summary;
    } catch (error) {
      console.error('Order API Error - getOrderSummary:', error);
      throw new Error('Failed to get order summary');
    }
  }
}

export default new OrderApi();
