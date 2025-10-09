/**
 * Connectivity Test Component for Candle System
 * 
 * This component helps debug network connectivity issues between
 * the mobile app and the backend server.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Wifi, AlertCircle, CheckCircle } from 'lucide-react-native';
import OrderApi from '../../services/OrderApi';

export default function ConnectivityTest() {
  const [isTesting, setIsTesting] = useState(false);
  const [testResults, setTestResults] = useState(null);

  const testConnectivity = async () => {
    setIsTesting(true);
    setTestResults(null);

    try {
      console.log('Starting connectivity test...');
      
      // Test basic connectivity
      const isConnected = await OrderApi.testConnectivity();
      
      if (isConnected) {
        setTestResults({
          status: 'success',
          message: 'Backend server is accessible!'
        });
        Alert.alert('Success', 'Backend server is accessible!');
      } else {
        setTestResults({
          status: 'error',
          message: 'Backend server is not accessible. Please check if the server is running.'
        });
        Alert.alert('Error', 'Backend server is not accessible. Please check if the server is running.');
      }
    } catch (error) {
      console.error('Connectivity test failed:', error);
      setTestResults({
        status: 'error',
        message: `Connectivity test failed: ${error.message}`
      });
      Alert.alert('Error', `Connectivity test failed: ${error.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Wifi size={24} color="#6B7280" />
        <Text style={styles.title}>Connectivity Test</Text>
      </View>
      
      <Text style={styles.description}>
        Test the connection between the mobile app and the backend server.
      </Text>

      <TouchableOpacity
        style={[styles.testButton, isTesting && styles.testButtonDisabled]}
        onPress={testConnectivity}
        disabled={isTesting}
      >
        {isTesting ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#FFFFFF" />
            <Text style={styles.testButtonText}>Testing...</Text>
          </View>
        ) : (
          <Text style={styles.testButtonText}>Test Connection</Text>
        )}
      </TouchableOpacity>

      {testResults && (
        <View style={[
          styles.resultContainer,
          testResults.status === 'success' ? styles.successResult : styles.errorResult
        ]}>
          {testResults.status === 'success' ? (
            <CheckCircle size={20} color="#059669" />
          ) : (
            <AlertCircle size={20} color="#DC2626" />
          )}
          <Text style={[
            styles.resultText,
            testResults.status === 'success' ? styles.successText : styles.errorText
          ]}>
            {testResults.message}
          </Text>
        </View>
      )}

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>Troubleshooting Tips:</Text>
        <Text style={styles.infoText}>• Make sure the backend server is running</Text>
        <Text style={styles.infoText}>• Check if the IP address is correct</Text>
        <Text style={styles.infoText}>• Ensure both devices are on the same network</Text>
        <Text style={styles.infoText}>• Try restarting the backend server</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    margin: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
    lineHeight: 20,
  },
  testButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  testButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  successResult: {
    backgroundColor: '#D1FAE5',
    borderColor: '#059669',
    borderWidth: 1,
  },
  errorResult: {
    backgroundColor: '#FEE2E2',
    borderColor: '#DC2626',
    borderWidth: 1,
  },
  resultText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  successText: {
    color: '#059669',
  },
  errorText: {
    color: '#DC2626',
  },
  infoContainer: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
});
