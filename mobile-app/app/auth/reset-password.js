/**
 * Reset Password Screen for Candle System Mobile App
 * 
 * This screen handles password reset:
 * - User enters new password
 * - Confirms new password
 * - Submits password change
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { ArrowLeft, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import forgotPasswordService from '../../services/ForgotPasswordService';

export default function ResetPasswordScreen() {
  const { email, userType } = useLocalSearchParams();
  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validatePassword = (password) => {
    const minLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password);

    const validation = {
      minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar,
      isValid: minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar
    };

    // Debug logging
    console.log('Password validation:', {
      password: password,
      validation: validation,
      allValid: validation.isValid
    });

    return validation;
  };

  const passwordValidation = validatePassword(formData.newPassword);

  const handleResetPassword = async () => {
    if (!formData.newPassword || !formData.confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!passwordValidation.isValid) {
      Alert.alert('Error', 'Password does not meet the requirements');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const result = await forgotPasswordService.changePassword(
        email, 
        formData.newPassword, 
        formData.confirmPassword, 
        userType
      );
      
      if (result.success) {
        Alert.alert(
          'Password Reset Successful',
          'Your password has been changed successfully. You can now sign in with your new password.',
          [
            {
              text: 'Sign In',
              onPress: () => {
                // Navigate back to login screen
                router.replace('/auth/login');
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Reset password error:', error);
      Alert.alert('Error', error.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={goBack} style={styles.backButton}>
              <ArrowLeft size={24} color="#6B7280" />
            </TouchableOpacity>
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.subtitle}>
              Enter your new password for{'\n'}
              <Text style={styles.emailText}>{email}</Text>
            </Text>
          </View>

          {/* Password Form */}
          <View style={styles.form}>
            {/* New Password */}
            <View style={styles.inputContainer}>
              <Lock size={20} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="New Password"
                value={formData.newPassword}
                onChangeText={(text) => setFormData({...formData, newPassword: text})}
                secureTextEntry={!showNewPassword}
                placeholderTextColor="#9CA3AF"
                returnKeyType="next"
              />
              <TouchableOpacity
                onPress={() => setShowNewPassword(!showNewPassword)}
                style={styles.eyeButton}
              >
                {showNewPassword ? (
                  <EyeOff size={20} color="#6B7280" />
                ) : (
                  <Eye size={20} color="#6B7280" />
                )}
              </TouchableOpacity>
            </View>

            {/* Confirm Password */}
            <View style={styles.inputContainer}>
              <Lock size={20} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="Confirm New Password"
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData({...formData, confirmPassword: text})}
                secureTextEntry={!showConfirmPassword}
                placeholderTextColor="#9CA3AF"
                returnKeyType="done"
                onSubmitEditing={handleResetPassword}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                style={styles.eyeButton}
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} color="#6B7280" />
                ) : (
                  <Eye size={20} color="#6B7280" />
                )}
              </TouchableOpacity>
            </View>

            {/* Password Requirements */}
            <View style={styles.requirementsContainer}>
              <Text style={styles.requirementsTitle}>Password Requirements:</Text>
              <View style={styles.requirementItem}>
                <CheckCircle 
                  size={16} 
                  color={passwordValidation.minLength ? '#10B981' : '#6B7280'} 
                />
                <Text style={[
                  styles.requirementText,
                  passwordValidation.minLength && styles.requirementTextValid
                ]}>
                  At least 8 characters
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <CheckCircle 
                  size={16} 
                  color={passwordValidation.hasUpperCase ? '#10B981' : '#6B7280'} 
                />
                <Text style={[
                  styles.requirementText,
                  passwordValidation.hasUpperCase && styles.requirementTextValid
                ]}>
                  One uppercase letter
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <CheckCircle 
                  size={16} 
                  color={passwordValidation.hasLowerCase ? '#10B981' : '#6B7280'} 
                />
                <Text style={[
                  styles.requirementText,
                  passwordValidation.hasLowerCase && styles.requirementTextValid
                ]}>
                  One lowercase letter
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <CheckCircle 
                  size={16} 
                  color={passwordValidation.hasNumbers ? '#10B981' : '#6B7280'} 
                />
                <Text style={[
                  styles.requirementText,
                  passwordValidation.hasNumbers && styles.requirementTextValid
                ]}>
                  One number
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <CheckCircle 
                  size={16} 
                  color={passwordValidation.hasSpecialChar ? '#10B981' : '#6B7280'} 
                />
                <Text style={[
                  styles.requirementText,
                  passwordValidation.hasSpecialChar && styles.requirementTextValid
                ]}>
                  One special character
                </Text>
              </View>
            </View>

            {/* Debug Info */}
            {__DEV__ && (
              <View style={{ padding: 10, backgroundColor: '#f0f0f0', marginBottom: 10 }}>
                <Text style={{ fontSize: 12, color: '#666' }}>
                  Debug: isValid={passwordValidation.isValid ? 'true' : 'false'}, 
                  passwordsMatch={formData.newPassword === formData.confirmPassword ? 'true' : 'false'}, 
                  loading={loading ? 'true' : 'false'}
                </Text>
              </View>
            )}

            {/* Reset Button */}
            <TouchableOpacity 
              style={[
                styles.resetButton, 
                (!passwordValidation.isValid || formData.newPassword !== formData.confirmPassword || loading) && styles.resetButtonDisabled
              ]} 
              onPress={handleResetPassword}
              disabled={!passwordValidation.isValid || formData.newPassword !== formData.confirmPassword || loading}
            >
              <CheckCircle size={20} color="#FFFFFF" />
              <Text style={styles.resetButtonText}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </Text>
            </TouchableOpacity>

            {/* Help Text */}
            <View style={styles.helpContainer}>
              <Text style={styles.helpText}>
                Make sure to use a strong password that you can remember. 
                You'll need this password to sign in to your account.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  backButton: {
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
    textAlign: 'center',
  },
  emailText: {
    fontWeight: '600',
    color: '#1F2937',
  },
  form: {
    paddingHorizontal: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  eyeButton: {
    padding: 8,
    marginRight: 8,
  },
  requirementsContainer: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  requirementTextValid: {
    color: '#10B981',
  },
  resetButton: {
    backgroundColor: '#F59E0B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  resetButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  helpContainer: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  helpText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
});
