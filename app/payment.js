/**
 * Payment Screen for Candle System
 * 
 * This screen provides payment functionality with:
 * - Payment form with card details
 * - Real-time validation
 * - Bank selection
 * - Payment processing
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  SafeAreaView,
  StatusBar,
  TouchableOpacity
} from 'react-native';
import { ArrowLeft, CreditCard } from 'lucide-react-native';
import { router } from 'expo-router';
import PaymentForm from '../components/PaymentForm';
import PaymentApi from '../services/PaymentApi';

export default function PaymentScreen() {
  const [loading, setLoading] = useState(false);

  // Get total amount from route params or use default
  const totalAmount = 150.00; // This would typically come from route params

  const handlePaymentSubmit = async (paymentData) => {
    setLoading(true);
    try {
      console.log('PaymentScreen - Processing payment:', paymentData);
      
      // Process the payment
      const result = await PaymentApi.processCardPayment(paymentData);
      
      console.log('PaymentScreen - Payment successful:', result);
      
      // Show success message
      Alert.alert(
        'Payment Successful',
        `Your payment of R${paymentData.totalAmount} has been processed successfully.`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate to success screen or back to cart
              router.replace('/(tabs)');
            }
          }
        ]
      );
    } catch (error) {
      console.error('PaymentScreen - Payment error:', error);
      
      Alert.alert(
        'Payment Failed',
        error.message || 'There was an error processing your payment. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Payment',
      'Are you sure you want to cancel this payment?',
      [
        { text: 'No', style: 'cancel' },
        { 
          text: 'Yes', 
          onPress: () => {
            router.back();
          }
        }
      ]
    );
  };

  const goBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.backButton}>
          <ArrowLeft size={24} color="#6B7280" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <CreditCard size={24} color="#F59E0B" />
          <Text style={styles.title}>Payment</Text>
        </View>
        <View style={styles.placeholder} />
      </View>

      {/* Payment Form */}
      <PaymentForm
        totalAmount={totalAmount}
        onPaymentSubmit={handlePaymentSubmit}
        onCancel={handleCancel}
        loading={loading}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginLeft: 8,
  },
  placeholder: {
    width: 40, // Same width as back button for centering
  },
});
