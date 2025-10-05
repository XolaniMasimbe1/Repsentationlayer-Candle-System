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
      
      // Login based on user type
      if (userType === 'store') {
        result = await RetailStoreApi.login({
          storeEmail: formData.email,
          passwordHash: formData.password
        });
      } else if (userType === 'admin') {
        result = await AdminApi.login({
          username: formData.email, // Admin uses username as email
          passwordHash: formData.password
        });
      } else if (userType === 'driver') {
        result = await DriverApi.login({
          username: formData.email, // Driver uses username as email
          passwordHash: formData.password
        });
      }

      if (result) {
        console.log('Login successful for', userType, ':', result);
        
        // Set user data based on type
        if (userType === 'store') {
          setUser(result);
          setStoreInfo(result);
          // Navigate to home page with products for store users
          router.replace('/');
        } else if (userType === 'admin') {
          setUser(result);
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
      
      // Handle specific error cases
      if (error.message.includes('Account is blocked')) {
        Alert.alert('Account Blocked', 'Your account has been blocked. Please contact the administrator for assistance.');
      } else if (error.message.includes('Invalid credentials')) {
        Alert.alert('Invalid Credentials', 'Invalid email or password. Please check your credentials and try again.');
      } else if (error.message.includes('Store not found') || error.message.includes('not found')) {
        Alert.alert('Account Not Found', 'No account found with this email address. Please check your email or create a new account.');
      } else if (error.message.includes('Invalid login data')) {
        Alert.alert('Invalid Data', 'Please check all fields and try again.');
      } else {
        Alert.alert('Login Failed', 'Unable to sign in. Please check your internet connection and try again.');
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
