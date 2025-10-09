import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load cart from localStorage on mount
    const storedCart = localStorage.getItem('candle_cart');
    if (storedCart) {
      try {
        setCartItems(JSON.parse(storedCart));
      } catch (error) {
        console.error('Error parsing stored cart data:', error);
        localStorage.removeItem('candle_cart');
      }
    }
  }, []);

  useEffect(() => {
    // Save cart to localStorage whenever it changes
    localStorage.setItem('candle_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.productNumber === product.productNumber);
      
      if (existingItem) {
        return prevItems.map(item =>
          item.productNumber === product.productNumber
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prevItems, { ...product, quantity }];
      }
    });
  };

  const removeFromCart = (productNumber) => {
    setCartItems(prevItems => 
      prevItems.filter(item => item.productNumber !== productNumber)
    );
  };

  const updateQuantity = (productNumber, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productNumber);
      return;
    }

    setCartItems(prevItems =>
      prevItems.map(item =>
        item.productNumber === productNumber
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const isProductInCart = (productNumber) => {
    return cartItems.some(item => item.productNumber === productNumber);
  };

  const getProductQuantityInCart = (productNumber) => {
    const item = cartItems.find(item => item.productNumber === productNumber);
    return item ? item.quantity : 0;
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
    isProductInCart,
    getProductQuantityInCart,
    loading
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
