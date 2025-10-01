/**
 * Role-Based Navigation Component for Candle System Mobile App
 * 
 * This component provides navigation based on user roles and authentication status.
 * It shows different navigation options based on the user's role (ADMIN, DRIVER, RETAIL_STORE).
 * 
 * Features:
 * - Role-based navigation items
 * - Authentication status checking
 * - Secure navigation with role validation
 * - Automatic logout on authentication failure
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { 
  User, 
  Shield, 
  Truck, 
  Store, 
  LogOut, 
  Settings, 
  BarChart3,
  Package,
  Users,
  MapPin,
  CreditCard,
  Bell
} from 'lucide-react-native';
import { useAuth } from '../hooks/useAuth';
import { router } from 'expo-router';

export default function RoleBasedNavigation({ onNavigate }) {
  const { user, isAuthenticated, logout, hasRole, testRoleAccess } = useAuth();
  const [roleTests, setRoleTests] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      testUserRoles();
    }
  }, [isAuthenticated, user]);

  const testUserRoles = async () => {
    setIsLoading(true);
    try {
      const roles = ['ADMIN', 'DRIVER', 'RETAIL_STORE'];
      const tests = {};

      for (const role of roles) {
        const result = await testRoleAccess(role);
        tests[role] = result;
      }

      setRoleTests(tests);
    } catch (error) {
      console.error('Role testing error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              if (onNavigate) onNavigate('login');
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          }
        }
      ]
    );
  };

  const navigateTo = (route) => {
    if (onNavigate) {
      onNavigate(route);
    } else {
      router.push(route);
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'ADMIN': return <Shield size={20} color="#DC2626" />;
      case 'DRIVER': return <Truck size={20} color="#059669" />;
      case 'RETAIL_STORE': return <Store size={20} color="#D97706" />;
      default: return <User size={20} color="#6B7280" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'ADMIN': return '#DC2626';
      case 'DRIVER': return '#059669';
      case 'RETAIL_STORE': return '#D97706';
      default: return '#6B7280';
    }
  };

  const getNavigationItems = () => {
    const baseItems = [
      { id: 'profile', title: 'Profile', icon: <User size={20} color="#6B7280" />, route: '/profile' },
      { id: 'settings', title: 'Settings', icon: <Settings size={20} color="#6B7280" />, route: '/settings' },
    ];

    const roleSpecificItems = [];

    // Admin specific items
    if (user?.role === 'ADMIN') {
      roleSpecificItems.push(
        { id: 'admin-dashboard', title: 'Admin Dashboard', icon: <BarChart3 size={20} color="#DC2626" />, route: '/admin-dashboard' },
        { id: 'user-management', title: 'User Management', icon: <Users size={20} color="#DC2626" />, route: '/admin/users' },
        { id: 'system-reports', title: 'System Reports', icon: <BarChart3 size={20} color="#DC2626" />, route: '/admin/reports' },
      );
    }

    // Driver specific items
    if (user?.role === 'DRIVER') {
      roleSpecificItems.push(
        { id: 'deliveries', title: 'My Deliveries', icon: <Truck size={20} color="#059669" />, route: '/driver/deliveries' },
        { id: 'routes', title: 'Delivery Routes', icon: <MapPin size={20} color="#059669" />, route: '/driver/routes' },
        { id: 'vehicle', title: 'Vehicle Info', icon: <Truck size={20} color="#059669" />, route: '/driver/vehicle' },
      );
    }

    // Retail Store specific items
    if (user?.role === 'RETAIL_STORE') {
      roleSpecificItems.push(
        { id: 'orders', title: 'My Orders', icon: <Package size={20} color="#D97706" />, route: '/orders' },
        { id: 'products', title: 'Products', icon: <Package size={20} color="#D97706" />, route: '/products' },
        { id: 'payments', title: 'Payments', icon: <CreditCard size={20} color="#D97706" />, route: '/payments' },
      );
    }

    return [...baseItems, ...roleSpecificItems];
  };

  if (!isAuthenticated || !user) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Please login to access navigation</Text>
        <TouchableOpacity style={styles.loginButton} onPress={() => navigateTo('/login')}>
          <Text style={styles.loginButtonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const navigationItems = getNavigationItems();

  return (
    <ScrollView style={styles.container}>
      {/* User Info Header */}
      <View style={styles.userHeader}>
        <View style={styles.userInfo}>
          {getRoleIcon(user.role)}
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{user.username}</Text>
            <Text style={[styles.userRole, { color: getRoleColor(user.role) }]}>
              {user.role.replace('_', ' ')}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <LogOut size={20} color="#DC2626" />
        </TouchableOpacity>
      </View>

      {/* Role Access Tests */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#F59E0B" />
          <Text style={styles.loadingText}>Testing role access...</Text>
        </View>
      ) : (
        <View style={styles.roleTestsContainer}>
          <Text style={styles.sectionTitle}>Role Access Status</Text>
          {Object.entries(roleTests).map(([role, test]) => (
            <View key={role} style={styles.roleTestItem}>
              <Text style={styles.roleTestText}>
                {role}: {test.success ? '✅ Access Granted' : '❌ Access Denied'}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Navigation Items */}
      <View style={styles.navigationContainer}>
        <Text style={styles.sectionTitle}>Navigation</Text>
        {navigationItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.navigationItem}
            onPress={() => navigateTo(item.route)}
          >
            {item.icon}
            <Text style={styles.navigationText}>{item.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Security Info */}
      <View style={styles.securityInfo}>
        <Text style={styles.sectionTitle}>Security Information</Text>
        <Text style={styles.securityText}>
          • Session-based authentication active
        </Text>
        <Text style={styles.securityText}>
          • Role-based access control enabled
        </Text>
        <Text style={styles.securityText}>
          • Automatic logout on session expiry
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userDetails: {
    marginLeft: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  userRole: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 2,
  },
  logoutButton: {
    padding: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#6B7280',
  },
  roleTestsContainer: {
    padding: 20,
    backgroundColor: '#FEF3C7',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  roleTestItem: {
    marginBottom: 4,
  },
  roleTestText: {
    fontSize: 14,
    color: '#374151',
  },
  navigationContainer: {
    padding: 20,
  },
  navigationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  navigationText: {
    fontSize: 16,
    color: '#374151',
    marginLeft: 12,
  },
  securityInfo: {
    padding: 20,
    backgroundColor: '#F0F9FF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  securityText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  errorText: {
    fontSize: 16,
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 20,
  },
  loginButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'center',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
