/**
 * Payment Form Component for Candle System
 * 
 * This component provides a comprehensive payment form with:
 * - Card number formatting (XXXX XXXX XXXX XXXX)
 * - Expiry date formatting (MM/YY)
 * - CVV validation (3 digits)
 * - Bank selection dropdown
 * - Real-time validation
 * - Input masks and formatting
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  FlatList
} from 'react-native';
import { CreditCard, Lock, User, Calendar, Building, ChevronDown } from 'lucide-react-native';
import { ValidationHelper, FormValidation, InputFormatter } from '../services/validation';
import { getBankOptions } from '../services/enums';

export default function PaymentForm({ 
  totalAmount, 
  onPaymentSubmit, 
  onCancel, 
  loading = false 
}) {
  const [formData, setFormData] = useState({
    totalAmount: totalAmount?.toString() || '',
    cardNumber: '',
    nameOnCard: '',
    expiryDate: '',
    cvv: '',
    bank: ''
  });

  const [validationErrors, setValidationErrors] = useState({});
  const [showBankDropdown, setShowBankDropdown] = useState(false);

  const bankOptions = getBankOptions();
  const selectedBank = bankOptions.find(option => option.value === formData.bank);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear validation error for this field when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const handleCardNumberChange = (value) => {
    const formatted = InputFormatter.formatCardNumber(value);
    handleInputChange('cardNumber', formatted);
  };

  const handleExpiryDateChange = (value) => {
    const formatted = InputFormatter.formatExpiryDate(value);
    handleInputChange('expiryDate', formatted);
  };

  const handleCvvChange = (value) => {
    const formatted = InputFormatter.formatCvv(value);
    handleInputChange('cvv', formatted);
  };

  const validateForm = () => {
    const validation = FormValidation.validatePayment(formData);
    setValidationErrors(validation.errors);
    return validation.isValid;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors in the form');
      return;
    }

    // Prepare payment data
    const paymentData = {
      totalAmount: parseFloat(formData.totalAmount),
      cardNumber: InputFormatter.cleanCardNumber(formData.cardNumber),
      nameOnCard: formData.nameOnCard,
      expiryDate: formData.expiryDate,
      cvv: formData.cvv,
      bank: formData.bank
    };

    onPaymentSubmit(paymentData);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Payment Details</Text>
        <Text style={styles.subtitle}>Enter your card information to complete the payment</Text>
      </View>

      <View style={styles.form}>
        {/* Total Amount */}
        <View>
          <Text style={styles.label}>Total Amount *</Text>
          <View style={[styles.inputContainer, validationErrors.totalAmount && styles.inputError]}>
            <Text style={styles.currencyIcon}>R</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter amount"
              value={formData.totalAmount}
              onChangeText={(text) => handleInputChange('totalAmount', text)}
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              returnKeyType="next"
            />
          </View>
          {validationErrors.totalAmount && (
            <Text style={styles.errorText}>{validationErrors.totalAmount}</Text>
          )}
        </View>

        {/* Card Number */}
        <View>
          <Text style={styles.label}>Card Number *</Text>
          <View style={[styles.inputContainer, validationErrors.cardNumber && styles.inputError]}>
            <CreditCard size={20} color="#6B7280" />
            <TextInput
              style={styles.input}
              placeholder="1234 5678 9012 3456"
              value={formData.cardNumber}
              onChangeText={handleCardNumberChange}
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              returnKeyType="next"
              maxLength={19} // XXXX XXXX XXXX XXXX
            />
          </View>
          {validationErrors.cardNumber && (
            <Text style={styles.errorText}>{validationErrors.cardNumber}</Text>
          )}
        </View>

        {/* Name on Card */}
        <View>
          <Text style={styles.label}>Name on Card *</Text>
          <View style={[styles.inputContainer, validationErrors.nameOnCard && styles.inputError]}>
            <User size={20} color="#6B7280" />
            <TextInput
              style={styles.input}
              placeholder="Enter name as it appears on card"
              value={formData.nameOnCard}
              onChangeText={(text) => handleInputChange('nameOnCard', text)}
              placeholderTextColor="#9CA3AF"
              returnKeyType="next"
              autoCapitalize="words"
            />
          </View>
          {validationErrors.nameOnCard && (
            <Text style={styles.errorText}>{validationErrors.nameOnCard}</Text>
          )}
        </View>

        {/* Expiry Date and CVV */}
        <View style={styles.row}>
          <View style={[styles.halfWidth]}>
            <Text style={styles.label}>Expiry Date *</Text>
            <View style={[styles.inputContainer, validationErrors.expiryDate && styles.inputError]}>
              <Calendar size={20} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="MM/YY"
                value={formData.expiryDate}
                onChangeText={handleExpiryDateChange}
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                returnKeyType="next"
                maxLength={5}
              />
            </View>
            {validationErrors.expiryDate && (
              <Text style={styles.errorText}>{validationErrors.expiryDate}</Text>
            )}
          </View>

          <View style={[styles.halfWidth]}>
            <Text style={styles.label}>CVV *</Text>
            <View style={[styles.inputContainer, validationErrors.cvv && styles.inputError]}>
              <Lock size={20} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="123"
                value={formData.cvv}
                onChangeText={handleCvvChange}
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                returnKeyType="next"
                maxLength={3}
                secureTextEntry
              />
            </View>
            {validationErrors.cvv && (
              <Text style={styles.errorText}>{validationErrors.cvv}</Text>
            )}
          </View>
        </View>

        {/* Bank Selection */}
        <View>
          <Text style={styles.label}>Bank *</Text>
          <View style={styles.dropdownContainer}>
            <TouchableOpacity
              style={[styles.dropdownButton, validationErrors.bank && styles.inputError]}
              onPress={() => setShowBankDropdown(!showBankDropdown)}
            >
              <View style={styles.dropdownButtonContent}>
                <Building size={20} color="#6B7280" />
                <Text style={styles.dropdownButtonText}>
                  {selectedBank ? selectedBank.label : 'Select Bank'}
                </Text>
              </View>
              <ChevronDown size={20} color="#6B7280" />
            </TouchableOpacity>
            {validationErrors.bank && (
              <Text style={styles.errorText}>{validationErrors.bank}</Text>
            )}
          </View>
          
          {showBankDropdown && (
            <View style={styles.dropdownList}>
              <FlatList
                data={bankOptions}
                keyExtractor={(item) => item.value}
                showsVerticalScrollIndicator={true}
                style={styles.dropdownScrollView}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.dropdownItem,
                      formData.bank === item.value && styles.selectedDropdownItem
                    ]}
                    onPress={() => {
                      handleInputChange('bank', item.value);
                      setShowBankDropdown(false);
                    }}
                  >
                    <Text style={[
                      styles.dropdownItemText,
                      formData.bank === item.value && styles.selectedDropdownItemText
                    ]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.cancelButton, loading && styles.buttonDisabled]}
            onPress={onCancel}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>
              {loading ? 'Processing...' : `Pay R${formData.totalAmount || '0'}`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  form: {
    paddingHorizontal: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 16,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
    marginLeft: 4,
  },
  inputError: {
    borderColor: '#EF4444',
    borderWidth: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 12,
  },
  currencyIcon: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  dropdownContainer: {
    position: 'relative',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  dropdownButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 12,
  },
  dropdownList: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    maxHeight: 200,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownScrollView: {
    maxHeight: 200,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedDropdownItem: {
    backgroundColor: '#FEF3C7',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#374151',
  },
  selectedDropdownItemText: {
    color: '#92400E',
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    marginBottom: 20,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#F59E0B',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginLeft: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    textAlign: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
