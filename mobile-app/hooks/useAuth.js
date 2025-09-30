import { useState, useEffect } from 'react';
import authService from '../services/AuthService';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    setIsLoading(true);
    try {
      const authData = await authService.getStoredAuthData();
      if (authData) {
        setUser(authData);
        setIsAuthenticated(true);
      } else {
        // Verify with backend
        const isAuth = await authService.isAuthenticated();
        if (isAuth) {
          const currentUser = await authService.getCurrentUser();
          if (currentUser) {
            setUser(currentUser);
            setIsAuthenticated(true);
          }
        }
      }
    } catch (error) {
      console.error('Auth status check error:', error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username, password, userType = 'retail_store') => {
    setIsLoading(true);
    try {
      const result = await authService.login(username, password, userType);
      
      if (result.success) {
        setUser(result.user);
        setIsAuthenticated(true);
        return result;
      } else {
        throw new Error(result.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
      // Clear local state even if backend logout fails
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const hasRole = async (role) => {
    try {
      return await authService.hasRole(role);
    } catch (error) {
      console.error('Role check error:', error);
      return false;
    }
  };

  const testRoleAccess = async (role) => {
    try {
      return await authService.testRoleAccess(role);
    } catch (error) {
      console.error('Role access test error:', error);
      return { success: false, message: error.message };
    }
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    hasRole,
    testRoleAccess,
    checkAuthStatus,
  };
}