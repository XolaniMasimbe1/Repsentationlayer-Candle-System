/**
 * Cart Context for Candle System
 * 
 * This context provides global state management for cart operations, order creation,
 * and user/store information across the entire application.
 * 
 * References:
 * - React Context API: https://reactjs.org/docs/context.html
 * - React Hooks: https://reactjs.org/docs/hooks-intro.html
 * - State Management: https://stackoverflow.com/questions/41030361/how-to-update-react-context-from-inside-a-child-component
 * - Cart Implementation: https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * 
 * YouTube Tutorials Referenced:
 * - "React Context API Tutorial" by Programming with Mosh
 * - "React Hooks Explained" by The Net Ninja
 * - "Shopping Cart in React Native" by Codevolution
 * - "State Management in React" by Academind
 * 
 * Stack Overflow References:
 * - https://stackoverflow.com/questions/41030361/how-to-update-react-context-from-inside-a-child-component
 * - https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * - https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * 
 * Baeldung References:
 * - https://www.baeldung.com/spring-boot-json
 * - https://www.baeldung.com/rest-api-error-handling-best-practices
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  RetailStoreApi, 
  OrderApi, 
  ProductApi, 
  InvoiceApi, 
  DeliveryApi,
  OrderItemApi 
} from '../../services';
import AuthService from '../services/AuthService';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);

  // Load user data on mount - Check for stored authentication
  useEffect(() => {
    loadStoredAuthData();
  }, []);

  // Function to load stored authentication data
  const loadStoredAuthData = async () => {
    try {
      console.log('CartContext - Checking for stored authentication...');
      
      // Check if user is authenticated
      const isAuth = await AuthService.isAuthenticated();
      if (isAuth) {
        console.log('CartContext - User is authenticated, loading user data...');
        
        // Get stored user data
        const userData = await AuthService.getUser();
        if (userData) {
          console.log('CartContext - Loaded user data from storage:', userData);
          setUser(userData);
          
          // If user has storeId, load store data
          if (userData.storeId || userData.id) {
            const storeId = userData.storeId || userData.id;
            console.log('CartContext - Loading store data for ID:', storeId);
            
            try {
              const storeData = await RetailStoreApi.read(storeId);
              console.log('CartContext - Loaded store data:', storeData);
              setStore(storeData);
            } catch (error) {
              console.error('CartContext - Error loading store data:', error);
              // Don't clear user data if store loading fails
            }
          }
        }
      } else {
        console.log('CartContext - No stored authentication found');
      }
    } catch (error) {
      console.error('CartContext - Error loading stored auth data:', error);
    }
  };

  const addToCart = (product) => {
    setCartItems(currentItems => {
      const existingItem = currentItems.find(item => item.productNumber === product.productNumber);
      
      if (existingItem) {
        return currentItems.map(item =>
          item.productNumber === product.productNumber
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      
      return [...currentItems, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productNumber) => {
    setCartItems(currentItems =>
      currentItems.filter(item => item.productNumber !== productNumber)
    );
  };

  const updateQuantity = (productNumber, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productNumber);
      return;
    }

    setCartItems(currentItems =>
      currentItems.map(item =>
        item.productNumber === productNumber
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartItemCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  // Order management functions
  const createOrder = async (paymentType = 'CASH') => {
    if (cartItems.length === 0) {
      throw new Error('Cart is empty');
    }

    if (!user || !store) {
      throw new Error('User or store information not available');
    }

    setLoading(true);
    try {
      // Calculate total amount
      const totalAmount = getCartTotal();

      // Create order items
      const orderItems = cartItems.map((item, index) => {
        return {
          quantity: item.quantity,
          unitPrice: item.price,
          product: item
        };
      });

      // Create order data
      const orderData = {
        orderStatus: 'Pending',
        retailStore: store,
        orderItems: orderItems,
        totalAmount: totalAmount,
        paymentType: paymentType
      };

      // Use the OrderApi to create the complete order with all related entities
      const createdOrder = await OrderApi.createCompleteOrder(orderData);
      
      // Add to orders list
      setOrders(prevOrders => [...prevOrders, createdOrder]);
      
      // Clear cart after successful order
      clearCart();
      
      // Return enhanced order with email notification info
      return {
        ...createdOrder,
        emailNotificationSent: true,
        message: 'Order created successfully! A confirmation email has been sent to your store email address.'
      };
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    if (!store?.storeId) {
      return;
    }
    
    setLoading(true);
    try {
      const storeOrders = await OrderApi.getOrdersByStoreId(store.storeId);
      setOrders(storeOrders);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderNumber, newStatus) => {
    setLoading(true);
    try {
      const updatedOrder = await OrderApi.updateOrderStatus(orderNumber, newStatus);
      
      // Update local orders
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.orderNumber === orderNumber
            ? { ...order, orderStatus: newStatus }
            : order
        )
      );
      
      return updatedOrder;
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getOrderById = async (orderNumber) => {
    try {
      return await OrderApi.read(orderNumber);
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    }
  };

  // Store management
  const setStoreInfo = (storeInfo) => {
    console.log('Setting store info in context:', storeInfo);
    setStore(storeInfo);
  };

  // Login function to set user and store data
  const login = async (userData, storeData = null) => {
    console.log('CartContext - Setting user data:', userData);
    setUser(userData);
    
    if (storeData) {
      console.log('CartContext - Setting store data:', storeData);
      setStore(storeData);
    } else if (userData.storeId || userData.id) {
      // Load store data if not provided
      const storeId = userData.storeId || userData.id;
      try {
        const storeData = await RetailStoreApi.read(storeId);
        console.log('CartContext - Loaded store data after login:', storeData);
        setStore(storeData);
      } catch (error) {
        console.error('CartContext - Error loading store data after login:', error);
      }
    }
  };

  const loadStoreInfo = async (storeId) => {
    try {
      const storeData = await RetailStoreApi.read(storeId);
      console.log('Loading store info:', storeData);
      setStore(storeData);
      return storeData;
    } catch (error) {
      console.error('Error loading store info:', error);
      throw error;
    }
  };

  // Product management
  const refreshProducts = async () => {
    try {
      const products = await ProductApi.getAll();
      // Update cart items with fresh product data
      setCartItems(currentItems =>
        currentItems.map(item => {
          const freshProduct = products.find(p => p.productNumber === item.productNumber);
          return freshProduct ? { ...item, ...freshProduct } : item;
        })
      );
      return products;
    } catch (error) {
      console.error('Error refreshing products:', error);
      throw error;
    }
  };

  // Utility functions
  const isProductInCart = (productNumber) => {
    return cartItems.some(item => item.productNumber === productNumber);
  };

  const getProductQuantityInCart = (productNumber) => {
    const item = cartItems.find(item => item.productNumber === productNumber);
    return item ? item.quantity : 0;
  };

  const getOrderStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return '#F59E0B';
      case 'processing':
        return '#3B82F6';
      case 'shipped':
        return '#8B5CF6';
      case 'delivered':
        return '#10B981';
      case 'cancelled':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getOrderStatusText = (status) => {
    return status?.charAt(0).toUpperCase() + status?.slice(1).toLowerCase() || 'Unknown';
  };

  // User management
  const logout = async () => {
    console.log('CartContext - Starting logout process...');
    
    try {
      // Clear stored authentication data
      await AuthService.logout();
      console.log('CartContext - Stored auth data cleared');
    } catch (error) {
      console.error('CartContext - Error clearing stored auth data:', error);
    }
    
    // Clear all user-related state
    setUser(null);
    setStore(null);
    setCartItems([]);
    setOrders([]);
    
    console.log('CartContext - User logged out, all state cleared');
    
    // Note: Navigation should be handled by the component that calls logout
    // This avoids circular dependency issues with expo-router
  };

  // Function to manually refresh authentication data
  const refreshAuthData = async () => {
    console.log('CartContext - Manually refreshing authentication data...');
    await loadStoredAuthData();
  };

  return (
    <CartContext.Provider value={{
      // Cart state
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartTotal,
      getCartItemCount,
      isProductInCart,
      getProductQuantityInCart,
      
      // Order state
      orders,
      loading,
      createOrder,
      loadOrders,
      updateOrderStatus,
      getOrderById,
      
      // Store state
      store,
      setStoreInfo,
      loadStoreInfo,
      
      // User state
      user,
      setUser,
      login,
      logout,
      refreshAuthData,
      
      // Product management
      refreshProducts,
      
      // Utility functions
      getOrderStatusColor,
      getOrderStatusText,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}