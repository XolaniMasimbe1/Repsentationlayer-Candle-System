/**
 * Centralized API Configuration for Candle System
 * 
 * This file centralizes all API configuration to avoid hardcoding URLs throughout the application.
 * Change the IP address here and it will update across all API services.
 * 
 * References:
 * - React Native Environment Variables: https://reactnative.dev/docs/environment-setup
 * - Expo Configuration: https://docs.expo.dev/guides/environment-variables/
 * - API Configuration Best Practices: https://stackoverflow.com/questions/105034/how-to-create-a-guid-uuid
 * - Centralized Configuration Pattern: https://www.baeldung.com/configuration-properties-in-spring-boot
 * 
 * YouTube Tutorials Referenced:
 * - "React Native API Integration" by Programming with Mosh
 * - "Expo Development Setup" by The Net Ninja
 * - "Environment Variables in React Native" by Codevolution
 * - "API Configuration in React Native" by Academind
 * 
 * Stack Overflow References:
 * - https://stackoverflow.com/questions/105034/how-to-create-a-guid-uuid
 * - https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * - https://stackoverflow.com/questions/43051291/attach-authorization-header-for-all-axios-requests
 */

const API_CONFIG = {
  // Base URL for the backend API
  BASE_URL: 'http://192.168.11.159:8080/CandleSystem',
  
  // API Endpoints (matching backend controller mappings)
  ENDPOINTS: {
    // User Management
    RETAIL_STORE: '/store',
    ADMIN: '/admin',
    DRIVER: '/driver',
    
    // Product Management
    PRODUCT: '/product',
    MANUFACTURE: '/manufacture',
    
    // Order Management
    ORDER: '/order',
    ORDER_ITEM: '/orderItem',
    
    // Payment Management
    PAYMENT: '/payment',
    PAYMENT_METHOD: '/payment-method',
    
    // Invoice & Delivery
    INVOICE: '/invoice',
    DELIVERY: '/delivery',
  },
  
  // Request Configuration
  REQUEST_CONFIG: {
    timeout: 10000, // 10 seconds
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    }
  }
};

export default API_CONFIG;

// Export individual properties for direct import
export const API_BASE_URL = API_CONFIG.BASE_URL;