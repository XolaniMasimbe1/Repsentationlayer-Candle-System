/**
 * Dedicated Login Page for Candle System
 * 
 * This is a clean, focused login page with:
 * - Sign in form
 * - Link to register
 * - Forgot password functionality
 * - Clean, modern design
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
  Linking
} from 'react-native';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, User } from 'lucide-react-native';
import { RetailStoreApi, AdminApi, DriverApi } from '../../../services';
import AuthService from '../../services/AuthService';
import { useCart } from '../../context/CartContext';
import { router } from 'expo-router';

export default function LoginPage() {
  const { setUser, setStoreInfo } = useCart();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [userType, setUserType] = useState('store'); // 'store', 'admin', 'driver'
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      let result;
      
      // Use JWT authentication for all user types
      if (userType === 'store') {
        // Use JWT AuthService for store login
        result = await AuthService.login(formData.email, formData.password);
      } else if (userType === 'admin') {
        // For admin, we need to use the admin-specific endpoint
        // For now, use the universal login which will try both admin and store
        result = await AuthService.login(formData.email, formData.password);
      } else if (userType === 'driver') {
        // For driver, use the old API for now
        result = await DriverApi.login({
          username: formData.email,
          passwordHash: formData.password
        });
      }

      if (result) {
        console.log('Login successful for', userType, ':', result);
        
        // Set user data based on type
        if (userType === 'store') {
          setUser(result.user);
          setStoreInfo(result.user);
          // Navigate to home page with products for store users
          router.replace('/');
        } else if (userType === 'admin') {
          setUser(result.user);
          // Navigate to admin dashboard for admin users
          router.replace('/admin-dashboard');
        } else if (userType === 'driver') {
          setUser(result);
          // Navigate to home page with products for driver users
          router.replace('/');
        }
      } else {
        Alert.alert('Error', 'Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      console.error('Error message:', error.message);
      
      // Handle specific error cases with user-friendly messages
      if (error.message.includes('Your account has been blocked') || 
          error.message.includes('Account is blocked') || 
          error.message.includes('blocked') || 
          error.message.includes('admin blocked')) {
        Alert.alert(
          '🚫 Account Blocked', 
          'Your account is blocked because the admin blocked it. Please contact the administrator for assistance.',
          [{ text: 'OK', style: 'default' }]
        );
      } else if (error.message.includes('Invalid password')) {
        Alert.alert(
          '🔒 Wrong Password', 
          'Incorrect password. Please check your password and try again.',
          [{ text: 'Try Again', style: 'default' }]
        );
      } else if (error.message.includes('Store not found') || error.message.includes('Admin not found')) {
        Alert.alert(
          '📧 Wrong Email', 
          'No account found with this email address. Please check your email address.',
          [{ text: 'OK', style: 'default' }]
        );
      } else if (error.message.includes('Invalid login data')) {
        Alert.alert(
          '⚠️ Invalid Data', 
          'Please check all fields and try again.',
          [{ text: 'OK', style: 'default' }]
        );
      } else {
        Alert.alert(
          '❌ Login Failed', 
          'Unable to sign in. Please check your internet connection and try again.',
          [{ text: 'OK', style: 'default' }]
        );
      }
    } finally {
      setLoading(false);
    }
  };


  const goToRegister = () => {
    router.push('/auth/register');
  };

  const goBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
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
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>
        </View>

        {/* User Type Selection */}
        <View style={styles.userTypeContainer}>
          <TouchableOpacity
            style={[styles.userTypeButton, userType === 'store' && styles.activeUserType]}
            onPress={() => setUserType('store')}
          >
            <User size={20} color={userType === 'store' ? '#FFFFFF' : '#6B7280'} />
            <Text style={[styles.userTypeText, userType === 'store' && styles.activeUserTypeText]}>
              Store Owner
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.userTypeButton, userType === 'admin' && styles.activeUserType]}
            onPress={() => setUserType('admin')}
          >
            <User size={20} color={userType === 'admin' ? '#FFFFFF' : '#6B7280'} />
            <Text style={[styles.userTypeText, userType === 'admin' && styles.activeUserTypeText]}>
              Admin
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.userTypeButton, userType === 'driver' && styles.activeUserType]}
            onPress={() => setUserType('driver')}
          >
            <User size={20} color={userType === 'driver' ? '#FFFFFF' : '#6B7280'} />
            <Text style={[styles.userTypeText, userType === 'driver' && styles.activeUserTypeText]}>
              Driver
            </Text>
          </TouchableOpacity>
        </View>

        {/* Login Form */}
        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Mail size={20} color="#6B7280" />
            <TextInput
              style={styles.input}
              placeholder={userType === 'store' ? 'Store Email' : 'Username/Email'}
              value={formData.email}
              onChangeText={(text) => setFormData({...formData, email: text})}
              placeholderTextColor="#9CA3AF"
              keyboardType={userType === 'store' ? 'email-address' : 'default'}
              returnKeyType="next"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Lock size={20} color="#6B7280" />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={formData.password}
              onChangeText={(text) => setFormData({...formData, password: text})}
              secureTextEntry={!showPassword}
              placeholderTextColor="#9CA3AF"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeButton}
            >
              {showPassword ? (
                <EyeOff size={20} color="#6B7280" />
              ) : (
                <Eye size={20} color="#6B7280" />
              )}
            </TouchableOpacity>
          </View>

          {/* Forgot Password Link */}
          <TouchableOpacity 
            style={styles.forgotPassword}
            onPress={() => router.push('/auth/forgot-password')}
          >
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>


          {/* Login Button */}
          <TouchableOpacity 
            style={[styles.loginButton, loading && styles.loginButtonDisabled]} 
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.loginButtonText}>
              {loading ? 'Signing In...' : 'Sign In'}
            </Text>
          </TouchableOpacity>

          {/* Register Link */}
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={goToRegister}>
              <Text style={styles.registerLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
  },
  userTypeContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    marginHorizontal: 20,
    marginBottom: 32,
  },
  userTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  activeUserType: {
    backgroundColor: '#F59E0B',
  },
  userTypeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginLeft: 4,
  },
  activeUserTypeText: {
    color: '#FFFFFF',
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
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '600',
  },
  loginButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  loginButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    fontSize: 14,
    color: '#6B7280',
  },
  registerLink: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '600',
  },
});
