/**
 * Security Dashboard Component for Candle System Mobile App
 * 
 * This component provides a comprehensive security testing and monitoring interface
 * for the Spring Security integration. It allows users to test role-based access,
 * view authentication status, and monitor security features.
 * 
 * Features:
 * - Authentication status display
 * - Role-based access testing
 * - Security endpoint testing
 * - Session management
 * - Real-time security monitoring
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { router } from 'expo-router';
import { 
  Shield, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  RefreshCw,
  LogOut,
  User,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react-native';
import { useAuth } from '../hooks/useAuth';
import secureApiService from '../services/SecureApiService';

export default function SecurityDashboard() {
  const { user, isAuthenticated, logout, hasRole, testRoleAccess } = useAuth();
  const [securityTests, setSecurityTests] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      runSecurityTests();
    }
  }, [isAuthenticated]);

  const runSecurityTests = async () => {
    setIsLoading(true);
    try {
      const tests = await secureApiService.testAllRoleAccesses();
      setSecurityTests(tests);
    } catch (error) {
      console.error('Security tests error:', error);
      Alert.alert('Error', 'Failed to run security tests');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await runSecurityTests();
    setRefreshing(false);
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
              // Navigate to login page after logout
              router.replace('/auth/login');
            } catch (error) {
              console.error('Logout error:', error);
              // Fallback to home page if login navigation fails
              router.replace('/');
              Alert.alert('Logout', 'Logged out successfully. Redirected to home page.');
            }
          }
        }
      ]
    );
  };

  const testSpecificRole = async (role) => {
    try {
      const result = await testRoleAccess(role);
      Alert.alert(
        `${role} Access Test`,
        result.success ? 'Access Granted ✅' : 'Access Denied ❌',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', `Failed to test ${role} access: ${error.message}`);
    }
  };

  const getStatusIcon = (success) => {
    return success ? (
      <CheckCircle size={20} color="#059669" />
    ) : (
      <XCircle size={20} color="#DC2626" />
    );
  };

  const getStatusColor = (success) => {
    return success ? '#059669' : '#DC2626';
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Shield size={48} color="#DC2626" />
          <Text style={styles.errorTitle}>Not Authenticated</Text>
          <Text style={styles.errorText}>
            Please login to access the security dashboard
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Shield size={24} color="#F59E0B" />
          <Text style={styles.headerTitle}>Security Dashboard</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <LogOut size={20} color="#DC2626" />
        </TouchableOpacity>
      </View>

      {/* User Info */}
      <View style={styles.userInfoCard}>
        <View style={styles.userInfoHeader}>
          <User size={20} color="#6B7280" />
          <Text style={styles.cardTitle}>Authentication Status</Text>
        </View>
        <View style={styles.userDetails}>
          <Text style={styles.userName}>{user?.username}</Text>
          <Text style={[styles.userRole, { color: getStatusColor(true) }]}>
            {user?.role} - Authenticated
          </Text>
          <View style={styles.statusRow}>
            <CheckCircle size={16} color="#059669" />
            <Text style={styles.statusText}>Session Active</Text>
          </View>
        </View>
      </View>

      {/* Security Tests */}
      <View style={styles.testsCard}>
        <View style={styles.cardHeader}>
          <Lock size={20} color="#6B7280" />
          <Text style={styles.cardTitle}>Role-Based Access Tests</Text>
          <TouchableOpacity onPress={runSecurityTests} disabled={isLoading}>
            <RefreshCw size={16} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#F59E0B" />
            <Text style={styles.loadingText}>Running security tests...</Text>
          </View>
        ) : (
          <View style={styles.testsContainer}>
            {Object.entries(securityTests).map(([role, test]) => (
              <View key={role} style={styles.testItem}>
                <View style={styles.testHeader}>
                  {getStatusIcon(test.success)}
                  <Text style={styles.testRole}>{role}</Text>
                  <TouchableOpacity 
                    onPress={() => testSpecificRole(role)}
                    style={styles.testButton}
                  >
                    <Text style={styles.testButtonText}>Test</Text>
                  </TouchableOpacity>
                </View>
                <Text style={[styles.testResult, { color: getStatusColor(test.success) }]}>
                  {test.success ? 'Access Granted' : 'Access Denied'}
                </Text>
                {showDetails && (
                  <Text style={styles.testMessage}>{test.message}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity 
          onPress={() => setShowDetails(!showDetails)}
          style={styles.detailsButton}
        >
          {showDetails ? <EyeOff size={16} color="#6B7280" /> : <Eye size={16} color="#6B7280" />}
          <Text style={styles.detailsButtonText}>
            {showDetails ? 'Hide Details' : 'Show Details'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Security Features */}
      <View style={styles.featuresCard}>
        <Text style={styles.cardTitle}>Security Features</Text>
        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <CheckCircle size={16} color="#059669" />
            <Text style={styles.featureText}>Form-based Authentication</Text>
          </View>
          <View style={styles.featureItem}>
            <CheckCircle size={16} color="#059669" />
            <Text style={styles.featureText}>Role-based Access Control</Text>
          </View>
          <View style={styles.featureItem}>
            <CheckCircle size={16} color="#059669" />
            <Text style={styles.featureText}>Session Management</Text>
          </View>
          <View style={styles.featureItem}>
            <CheckCircle size={16} color="#059669" />
            <Text style={styles.featureText}>Automatic Logout on Expiry</Text>
          </View>
          <View style={styles.featureItem}>
            <CheckCircle size={16} color="#059669" />
            <Text style={styles.featureText}>Secure API Endpoints</Text>
          </View>
        </View>
      </View>

      {/* Security Info */}
      <View style={styles.infoCard}>
        <Text style={styles.cardTitle}>Security Information</Text>
        <Text style={styles.infoText}>
          This dashboard demonstrates the Spring Security integration with role-based access control.
          Each role (ADMIN, DRIVER, RETAIL_STORE) has different permissions and can access different endpoints.
        </Text>
        <Text style={styles.infoText}>
          The authentication is session-based, meaning your login persists until you logout or the session expires.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 8,
  },
  logoutButton: {
    padding: 8,
  },
  userInfoCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  userInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 8,
  },
  userDetails: {
    marginLeft: 28,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  userRole: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#059669',
    marginLeft: 8,
  },
  testsCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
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
  testsContainer: {
    marginBottom: 16,
  },
  testItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  testHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  testRole: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginLeft: 8,
    flex: 1,
  },
  testButton: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  testResult: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
    marginLeft: 28,
  },
  testMessage: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    marginLeft: 28,
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
  },
  detailsButtonText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
  },
  featuresCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  featuresList: {
    marginTop: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
  },
  infoCard: {
    backgroundColor: '#F0F9FF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  infoText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginTop: 8,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#DC2626',
    marginTop: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
});
