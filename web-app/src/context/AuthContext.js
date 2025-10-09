import React, { createContext, useContext, useState, useEffect } from 'react';
import { JwtAuthService } from '../services';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for JWT authentication on app load
    const checkAuth = () => {
      try {
        if (JwtAuthService.isAuthenticated()) {
          const userData = JwtAuthService.getUser();
          if (userData) {
            setUser(userData);
          }
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        JwtAuthService.logout();
      }
      setLoading(false);
    };
    
    checkAuth();
  }, []);

  const login = (userData, userType = 'user') => {
    const userWithType = {
      ...userData,
      userType: userType
    };
    setUser(userWithType);
    // JWT data is already stored by JwtAuthService
  };

  const logout = () => {
    setUser(null);
    JwtAuthService.logout();
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
