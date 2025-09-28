/**
 * Login Screen Component for Candle System
 * 
 * This component handles user authentication for different user types (Store Owner, Admin, Driver)
 * with dynamic form fields and API integration.
 * 
 * References:
 * - React Native Forms: https://reactnative.dev/docs/textinput
 * - Form Validation: https://stackoverflow.com/questions/46155/how-to-validate-an-email-address-in-javascript
 * - Authentication Flow: https://stackoverflow.com/questions/43051291/attach-authorization-header-for-all-axios-requests
 * - Dynamic Form Fields: https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * 
 * YouTube Tutorials Referenced:
 * - "React Native Forms Tutorial" by Programming with Mosh
 * - "Authentication in React Native" by The Net Ninja
 * - "Form Validation in React Native" by Codevolution
 * - "Dynamic Forms in React" by Academind
 * 
 * Stack Overflow References:
 * - https://stackoverflow.com/questions/46155/how-to-validate-an-email-address-in-javascript
 * - https://stackoverflow.com/questions/43051291/attach-authorization-header-for-all-axios-requests
 * - https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * - https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * 
 * Baeldung References:
 * - https://www.baeldung.com/spring-security-authentication
 * - https://www.baeldung.com/rest-api-error-handling-best-practices
 */
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  ScrollView
} from 'react-native';
import { Mail, Lock, User, Store, Shield, Truck, Eye, EyeOff } from 'lucide-react-native';
import { RetailStoreApi, AdminApi, DriverApi, Province, getProvinceOptions } from '../services';
import { useCart } from '../context/CartContext';

export default function LoginScreen({ onLogin }) {
  const { setUser, setStoreInfo, loadStoreInfo } = useCart();
  const [isLogin, setIsLogin] = useState(true);
  const [userType, setUserType] = useState('store'); // 'store', 'admin', 'driver'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    // Common fields
    username: '',
    password: '',
    confirmPassword: '',
    
    // Store-specific fields
    storeName: '',
    storeEmail: '', // This is the ONLY email for stores
    
    // Admin-specific fields
    adminEmail: '',
    adminPhoneNumber: '',
    
    // Driver-specific fields
    driverEmail: '',
    driverPhoneNumber: '',
    licenseNumber: '',
    vehicleType: '',
    
    // Address fields (ONLY for stores)
    streetNumber: '',
    streetName: '',
    suburb: '',
    city: '',
    province: '',
    postalCode: '',
    country: 'South Africa',
    
    // Contact fields (ONLY for stores)
    contactFirstName: '',
    contactLastName: '',
    contactEmail: '',
    contactPhone: '',
  });

  // Test backend connection on component mount
  React.useEffect(() => {
    const testConnection = async () => {
      try {
        const isConnected = await RetailStoreApi.getAll();
        console.log('Backend connection test:', isConnected ? 'SUCCESS' : 'FAILED');
      } catch (error) {
        console.log('Backend connection test error:', error.message);
      }
    };
    
    testConnection();
  }, []);

  // Create refs for input fields
  const passwordRef = useRef();
  const emailRef = useRef();
  const phoneRef = useRef();
  const storeNameRef = useRef();
  const streetRef = useRef();
  const cityRef = useRef();
  const postalCodeRef = useRef();
  const provinceRef = useRef();

  const focusNextField = (nextField) => {
    nextField?.current?.focus();
  };

  const handleSubmit = async () => {
    if (isLogin) {
      try {
        let result;
        
        // Login based on user type
        if (userType === 'store') {
          result = await RetailStoreApi.login({
            storeEmail: formData.username, // Backend expects storeEmail for login
            passwordHash: formData.password
          });
        } else if (userType === 'admin') {
          result = await AdminApi.login({
            username: formData.username,
            passwordHash: formData.password
          });
        } else if (userType === 'driver') {
          result = await DriverApi.login({
            username: formData.username,
            passwordHash: formData.password
          });
        }

        if (result) {
          console.log('Login successful for', userType, ':', result);
          
          // Set user data based on type
          if (userType === 'store') {
            setUser(result);
            setStoreInfo(result);
          } else if (userType === 'admin') {
            setUser(result);
            // Admin doesn't have store info
          } else if (userType === 'driver') {
            setUser(result);
            // Driver doesn't have store info
          }
          
          onLogin();
        } else {
          Alert.alert('Error', 'Invalid credentials');
        }
      } catch (error) {
        console.error('Login error:', error);
        Alert.alert('Error', 'Login failed. Please try again.');
      }
    } else {
      try {
        let result;
        
        // Validate passwords match for store registration
        if (userType === 'store' && formData.password !== formData.confirmPassword) {
          Alert.alert('Error', 'Passwords do not match');
          return;
        }

        // Registration based on user type
        if (userType === 'store') {
          const registrationData = {
            storeName: formData.storeName,
            storeEmail: formData.storeEmail,
            passwordHash: formData.password,
            address: {
              streetNumber: formData.streetNumber,
              streetName: formData.streetName,
              suburb: formData.suburb,
              city: formData.city,
              province: formData.province,
              postalCode: formData.postalCode,
              country: formData.country
            },
            contacts: [{
              firstName: formData.contactFirstName,
              lastName: formData.contactLastName,
              email: formData.contactEmail,
              phone: formData.contactPhone
            }]
          };
          
          result = await RetailStoreApi.createCompleteStore(registrationData);
        } else if (userType === 'admin') {
          // Admin has NO address - only basic fields
          const registrationData = {
            username: formData.username,
            passwordHash: formData.password,
            email: formData.adminEmail,
            phoneNumber: formData.adminPhoneNumber
          };
          
          result = await AdminApi.register(registrationData);
        } else if (userType === 'driver') {
          // Driver has NO address - only basic fields + license/vehicle
          const registrationData = {
            username: formData.username,
            passwordHash: formData.password,
            email: formData.driverEmail,
            phoneNumber: formData.driverPhoneNumber,
            licenseNumber: formData.licenseNumber,
            vehicleType: formData.vehicleType
          };
          
          result = await DriverApi.register(registrationData);
        }

        if (result) {
          console.log('Registration successful for', userType, ':', result);
          
          // Set user data based on type
          if (userType === 'store') {
            setUser(result);
            setStoreInfo(result);
          } else if (userType === 'admin') {
            setUser(result);
          } else if (userType === 'driver') {
            setUser(result);
          }
          
          Alert.alert('Success', `${userType.charAt(0).toUpperCase() + userType.slice(1)} registered successfully`, [
            { text: 'OK', onPress: () => setIsLogin(true) }
          ]);
        } else {
          Alert.alert('Error', 'Registration failed');
        }
      } catch (error) {
        console.error('Registration error:', error);
        Alert.alert('Error', 'Registration failed. Please try again.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Ezelina Candle</Text>
          <Text style={styles.subtitle}>Illuminating Moments, Crafting Memories</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[styles.toggleButton, isLogin && styles.activeToggle]}
              onPress={() => setIsLogin(true)}
            >
              <Text style={[styles.toggleText, isLogin && styles.activeToggleText]}>Login</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, !isLogin && styles.activeToggle]}
              onPress={() => setIsLogin(false)}
            >
              <Text style={[styles.toggleText, !isLogin && styles.activeToggleText]}>Register</Text>
            </TouchableOpacity>
          </View>

          {/* User Type Selection */}
          <View style={styles.userTypeContainer}>
            <TouchableOpacity
              style={[styles.userTypeButton, userType === 'store' && styles.activeUserType]}
              onPress={() => setUserType('store')}
            >
              <Store size={20} color={userType === 'store' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[styles.userTypeText, userType === 'store' && styles.activeUserTypeText]}>
                Store Owner
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.userTypeButton, userType === 'admin' && styles.activeUserType]}
              onPress={() => setUserType('admin')}
            >
              <Shield size={20} color={userType === 'admin' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[styles.userTypeText, userType === 'admin' && styles.activeUserTypeText]}>
                Admin
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.userTypeButton, userType === 'driver' && styles.activeUserType]}
              onPress={() => setUserType('driver')}
            >
              <Truck size={20} color={userType === 'driver' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[styles.userTypeText, userType === 'driver' && styles.activeUserTypeText]}>
                Driver
              </Text>
            </TouchableOpacity>
          </View>

          {!isLogin && (
            <View style={styles.userTypeBanner}>
              {userType === 'store' && (
                <>
                  <Store size={24} color="#F59E0B" />
                  <Text style={styles.bannerText}>Store Owner Registration</Text>
                </>
              )}
              {userType === 'admin' && (
                <>
                  <Shield size={24} color="#F59E0B" />
                  <Text style={styles.bannerText}>Admin Registration</Text>
                </>
              )}
              {userType === 'driver' && (
                <>
                  <Truck size={24} color="#F59E0B" />
                  <Text style={styles.bannerText}>Driver Registration</Text>
                </>
              )}
            </View>
          )}

          {/* Store Name field - first for store registration */}
          {!isLogin && userType === 'store' && (
            <View style={styles.inputContainer}>
              <Store size={20} color="#6B7280" />
              <TextInput
                ref={storeNameRef}
                style={styles.input}
                placeholder="Store Name"
                value={formData.storeName}
                onChangeText={(text) => setFormData({...formData, storeName: text})}
                placeholderTextColor="#9CA3AF"
                returnKeyType="next"
                onSubmitEditing={() => focusNextField(passwordRef)}
              />
            </View>
          )}

          {/* Username/Email field - different for each user type */}
          <View style={styles.inputContainer}>
            <User size={20} color="#6B7280" />
            <TextInput
              style={styles.input}
              placeholder={userType === 'store' ? 'Store Email' : 'Username'}
              value={userType === 'store' ? formData.storeEmail : formData.username}
              onChangeText={(text) => {
                if (userType === 'store') {
                  setFormData({...formData, storeEmail: text});
                } else {
                  setFormData({...formData, username: text});
                }
              }}
              placeholderTextColor="#9CA3AF"
              keyboardType={userType === 'store' ? 'email-address' : 'default'}
              returnKeyType="next"
              onSubmitEditing={() => focusNextField(passwordRef)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Lock size={20} color="#6B7280" />
            <TextInput
              ref={passwordRef}
              style={styles.input}
              placeholder="Password"
              value={formData.password}
              onChangeText={(text) => setFormData({...formData, password: text})}
              secureTextEntry={!showPassword}
              placeholderTextColor="#9CA3AF"
              returnKeyType={isLogin ? "done" : "next"}
              onSubmitEditing={isLogin ? handleSubmit : () => {
                if (!isLogin && userType === 'store') {
                  // For store registration, go to confirm password next
                  focusNextField(emailRef);
                } else if (!isLogin) {
                  focusNextField(emailRef);
                }
              }}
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

          {/* Confirm Password for Store Registration - right after password */}
          {!isLogin && userType === 'store' && (
            <View style={styles.inputContainer}>
              <Lock size={20} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData({...formData, confirmPassword: text})}
                secureTextEntry={!showConfirmPassword}
                placeholderTextColor="#9CA3AF"
                returnKeyType="next"
                onSubmitEditing={() => focusNextField(emailRef)}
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
          )}

          {!isLogin && (
            <>

              {/* Driver-specific fields */}
              {userType === 'driver' && (
                <>
                  <View style={styles.inputContainer}>
                    <Truck size={20} color="#6B7280" />
                    <TextInput
                      style={styles.input}
                      placeholder="License Number"
                      value={formData.licenseNumber}
                      onChangeText={(text) => setFormData({...formData, licenseNumber: text})}
                      placeholderTextColor="#9CA3AF"
                      returnKeyType="next"
                      onSubmitEditing={() => focusNextField(emailRef)}
                    />
                  </View>
                  <View style={styles.inputContainer}>
                    <Truck size={20} color="#6B7280" />
                    <TextInput
                      style={styles.input}
                      placeholder="Vehicle Type (e.g., Van, Truck)"
                      value={formData.vehicleType}
                      onChangeText={(text) => setFormData({...formData, vehicleType: text})}
                      placeholderTextColor="#9CA3AF"
                      returnKeyType="next"
                      onSubmitEditing={() => focusNextField(emailRef)}
                    />
                  </View>
                </>
              )}

              {/* Email and Phone fields - different for each user type */}
              {userType === 'store' && (
                <>
                  {/* Store email is already collected at the top for login */}
                </>
              )}

              {userType === 'admin' && (
                <>
                  <View style={styles.inputContainer}>
                    <Mail size={20} color="#6B7280" />
                    <TextInput
                      ref={emailRef}
                      style={styles.input}
                      placeholder="Admin Email"
                      value={formData.adminEmail}
                      onChangeText={(text) => setFormData({...formData, adminEmail: text})}
                      placeholderTextColor="#9CA3AF"
                      keyboardType="email-address"
                      returnKeyType="next"
                      onSubmitEditing={() => focusNextField(phoneRef)}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.phoneIcon}>📱</Text>
                    <TextInput
                      ref={phoneRef}
                      style={styles.input}
                      placeholder="Admin Phone Number"
                      value={formData.adminPhoneNumber}
                      onChangeText={(text) => setFormData({...formData, adminPhoneNumber: text})}
                      placeholderTextColor="#9CA3AF"
                      keyboardType="phone-pad"
                      returnKeyType="done"
                      onSubmitEditing={handleSubmit}
                    />
                  </View>
                </>
              )}

              {userType === 'driver' && (
                <>
                  <View style={styles.inputContainer}>
                    <Mail size={20} color="#6B7280" />
                    <TextInput
                      ref={emailRef}
                      style={styles.input}
                      placeholder="Driver Email"
                      value={formData.driverEmail}
                      onChangeText={(text) => setFormData({...formData, driverEmail: text})}
                      placeholderTextColor="#9CA3AF"
                      keyboardType="email-address"
                      returnKeyType="next"
                      onSubmitEditing={() => focusNextField(phoneRef)}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.phoneIcon}>📱</Text>
                    <TextInput
                      ref={phoneRef}
                      style={styles.input}
                      placeholder="Driver Phone Number"
                      value={formData.driverPhoneNumber}
                      onChangeText={(text) => setFormData({...formData, driverPhoneNumber: text})}
                      placeholderTextColor="#9CA3AF"
                      keyboardType="phone-pad"
                      returnKeyType="next"
                      onSubmitEditing={() => focusNextField(streetRef)}
                    />
                  </View>
                </>
              )}

              {/* Address fields - ONLY for stores */}
              {userType === 'store' && (
                <>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Address Information</Text>
                  </View>

                  <View style={styles.row}>
                    <View style={[styles.inputContainer, styles.halfWidth]}>
                      <Text style={styles.addressIcon}>🏠</Text>
                      <TextInput
                        ref={streetRef}
                        style={styles.input}
                        placeholder="Street Number"
                        value={formData.streetNumber}
                        onChangeText={(text) => setFormData({...formData, streetNumber: text})}
                        placeholderTextColor="#9CA3AF"
                        returnKeyType="next"
                        onSubmitEditing={() => focusNextField(cityRef)}
                      />
                    </View>
                    <View style={[styles.inputContainer, styles.halfWidth]}>
                      <Text style={styles.addressIcon}>🏠</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Street Name"
                        value={formData.streetName}
                        onChangeText={(text) => setFormData({...formData, streetName: text})}
                        placeholderTextColor="#9CA3AF"
                        returnKeyType="next"
                        onSubmitEditing={() => focusNextField(cityRef)}
                      />
                    </View>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.addressIcon}>🏠</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Suburb"
                      value={formData.suburb}
                      onChangeText={(text) => setFormData({...formData, suburb: text})}
                      placeholderTextColor="#9CA3AF"
                      returnKeyType="next"
                      onSubmitEditing={() => focusNextField(cityRef)}
                    />
                  </View>

                  <View style={styles.row}>
                    <View style={[styles.inputContainer, styles.halfWidth]}>
                      <TextInput
                        ref={cityRef}
                        style={styles.input}
                        placeholder="City"
                        value={formData.city}
                        onChangeText={(text) => setFormData({...formData, city: text})}
                        placeholderTextColor="#9CA3AF"
                        returnKeyType="next"
                        onSubmitEditing={() => focusNextField(postalCodeRef)}
                      />
                    </View>

                    <View style={[styles.inputContainer, styles.halfWidth]}>
                      <TextInput
                        ref={postalCodeRef}
                        style={styles.input}
                        placeholder="Postal Code"
                        value={formData.postalCode}
                        onChangeText={(text) => setFormData({...formData, postalCode: text})}
                        placeholderTextColor="#9CA3AF"
                        keyboardType="numeric"
                        returnKeyType="next"
                        onSubmitEditing={() => focusNextField(provinceRef)}
                      />
                    </View>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.locationIcon}>📍</Text>
                    <TextInput
                      ref={provinceRef}
                      style={styles.input}
                      placeholder="Province"
                      value={formData.province}
                      onChangeText={(text) => setFormData({...formData, province: text})}
                      placeholderTextColor="#9CA3AF"
                      returnKeyType="next"
                      onSubmitEditing={() => focusNextField(phoneRef)}
                    />
                  </View>

                  {/* Contact fields for store registration */}
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Contact Person Information</Text>
                  </View>

                  <View style={styles.row}>
                    <View style={[styles.inputContainer, styles.halfWidth]}>
                      <TextInput
                        style={styles.input}
                        placeholder="First Name"
                        value={formData.contactFirstName}
                        onChangeText={(text) => setFormData({...formData, contactFirstName: text})}
                        placeholderTextColor="#9CA3AF"
                        returnKeyType="next"
                      />
                    </View>
                    <View style={[styles.inputContainer, styles.halfWidth]}>
                      <TextInput
                        style={styles.input}
                        placeholder="Last Name"
                        value={formData.contactLastName}
                        onChangeText={(text) => setFormData({...formData, contactLastName: text})}
                        placeholderTextColor="#9CA3AF"
                        returnKeyType="next"
                      />
                    </View>
                  </View>

                  <View style={styles.inputContainer}>
                    <Mail size={20} color="#6B7280" />
                    <TextInput
                      style={styles.input}
                      placeholder="Contact Email"
                      value={formData.contactEmail}
                      onChangeText={(text) => setFormData({...formData, contactEmail: text})}
                      placeholderTextColor="#9CA3AF"
                      keyboardType="email-address"
                      returnKeyType="next"
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.phoneIcon}>📱</Text>
                    <TextInput
                      ref={phoneRef}
                      style={styles.input}
                      placeholder="Contact Phone"
                      value={formData.contactPhone}
                      onChangeText={(text) => setFormData({...formData, contactPhone: text})}
                      placeholderTextColor="#9CA3AF"
                      keyboardType="phone-pad"
                      returnKeyType="done"
                      onSubmitEditing={handleSubmit}
                    />
                  </View>
                </>
              )}
            </>
          )}

          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitText}>
              {isLogin ? 'Login' : 'Register'}
            </Text>
          </TouchableOpacity>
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
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 32,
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
  form: {
    flex: 1,
    paddingHorizontal: 20,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeToggle: {
    backgroundColor: '#F59E0B',
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeToggleText: {
    color: '#FFFFFF',
  },
  userTypeContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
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
  userTypeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF3C7',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  bannerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400E',
    marginLeft: 8,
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  submitButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  phoneIcon: {
    fontSize: 20,
  },
  addressIcon: {
    fontSize: 20,
  },
  locationIcon: {
    fontSize: 20,
  },
  sectionHeader: {
    marginTop: 20,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 8,
  },
  eyeButton: {
    padding: 8,
    marginRight: 8,
  },
});