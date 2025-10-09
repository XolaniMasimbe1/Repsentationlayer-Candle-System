/**
 * Security Dashboard Page for Candle System Mobile App
 * 
 * This page provides access to the security dashboard component
 * for testing and monitoring the Spring Security integration.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import SecurityDashboard from '../components/SecurityDashboard';

export default function SecurityDashboardPage() {
  return (
    <View style={styles.container}>
      <SecurityDashboard />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
});
