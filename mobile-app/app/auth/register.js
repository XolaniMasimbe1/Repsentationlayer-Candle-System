/**
 * Dedicated Register Page for Candle System
 * 
 * This is a clean, focused registration page with:
 * - User type selection
 * - Registration form
 * - Link to login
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
  ScrollView
} from 'react-native';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, User, Store, Shield, Truck, ChevronDown } from 'lucide-react-native';
import { RetailStoreApi, AdminApi, DriverApi, Province, getProvinceOptions } from '../../../services';
import { useCart } from '../../context/CartContext';
import { router } from 'expo-router';
import { ValidationHelper, FormValidation, InputFormatter } from '../../../services/validation';

export default function RegisterPage() {
  const { setUser, setStoreInfo } = useCart();
  const [userType, setUserType] = useState('store');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showProvinceDropdown, setShowProvinceDropdown] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  
 const [formData, setFormData] = useState({
    // Common fields
    username: '',
    password: '',
    confirmPassword: '',
    
    // Store-specific fields
    storeName: '',
    storeEmail: '',
    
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

  const provinceOptions = getProvinceOptions();
  const selectedProvince = provinceOptions.find(option => option.value === formData.province);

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

  const handlePhoneChange = (field, value) => {
    const formatted = InputFormatter.formatPhoneNumber(value);
    handleInputChange(field, formatted);
  };

  const handlePostalCodeChange = (field, value) => {
    const formatted = InputFormatter.formatPostalCode(value);
    handleInputChange(field, formatted);
  };

  const validateForm = () => {
    let validation;
    
    switch (userType) {
      case 'store':
        validation = FormValidation.validateStoreRegistration(formData);
        break;
      case 'admin':
        validation = FormValidation.validateAdminRegistration(formData);
        break;
      case 'driver':
        validation = FormValidation.validateDriverRegistration(formData);
        break;
      default:
        validation = { isValid: false, errors: {} };
    }
    
    setValidationErrors(validation.errors);
    return validation.isValid;
  };

  const handleRegister = async () => {
    // Validate form before submission
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors in the form');
      return;
    }

    setLoading(true);
    try {
      let result;
      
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
            phone: InputFormatter.cleanPhoneNumber(formData.contactPhone)
          }]
        };
        
        result = await RetailStoreApi.createCompleteStore(registrationData);
      } else if (userType === 'admin') {
        const registrationData = {
          username: formData.username,
          passwordHash: formData.password,
          email: formData.adminEmail,
          phoneNumber: InputFormatter.cleanPhoneNumber(formData.adminPhoneNumber)
        };
        
        result = await AdminApi.register(registrationData);
      } else if (userType === 'driver') {
        const registrationData = {
          username: formData.username,
          passwordHash: formData.password,
          email: formData.driverEmail,
          phoneNumber: InputFormatter.cleanPhoneNumber(formData.driverPhoneNumber),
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
        } else {
          setUser(result);
        }
        
        Alert.alert('Success', `${userType.charAt(0).toUpperCase() + userType.slice(1)} registered successfully`, [
          { text: 'OK', onPress: () => router.back() }
        ]);
      } else {
        Alert.alert('Error', 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert('Error', 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    router.back();
  };

  const goToLogin = () => {
    router.push('/auth/login');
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
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join Ezelina Candle System</Text>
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

        {/* Registration Form */}
        <View style={styles.form}>
          {/* Store Name field - first for store registration */}
          {userType === 'store' && (
            <View>
              <Text style={styles.label}>Store Name *</Text>
              <View style={[styles.inputContainer, validationErrors.storeName && styles.inputError]}>
                <Store size={20} color="#6B7280" />
                <TextInput
                  style={styles.input}
                  placeholder="Enter store name"
                  value={formData.storeName}
                  onChangeText={(text) => handleInputChange('storeName', text)}
                  placeholderTextColor="#9CA3AF"
                  returnKeyType="next"
                />
              </View>
              {validationErrors.storeName && (
                <Text style={styles.errorText}>{validationErrors.storeName}</Text>
              )}
            </View>
          )}

          {/* Username/Email field - different for each user type */}
          <View>
            <Text style={styles.label}>
              {userType === 'store' ? 'Store Email Address *' : 'Username *'}
            </Text>
            <View style={[styles.inputContainer, 
              (validationErrors.storeEmail || validationErrors.username) && styles.inputError]}>
              <User size={20} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder={userType === 'store' ? 'Enter store email' : 'Enter username'}
                value={userType === 'store' ? formData.storeEmail : formData.username}
                onChangeText={(text) => {
                  if (userType === 'store') {
                    handleInputChange('storeEmail', text);
                  } else {
                    handleInputChange('username', text);
                  }
                }}
                placeholderTextColor="#9CA3AF"
                keyboardType={userType === 'store' ? 'email-address' : 'default'}
                returnKeyType="next"
              />
            </View>
            {(validationErrors.storeEmail || validationErrors.username) && (
              <Text style={styles.errorText}>
                {validationErrors.storeEmail || validationErrors.username}
              </Text>
            )}
          </View>

          <View>
            <Text style={styles.label}>Password *</Text>
            <View style={[styles.inputContainer, validationErrors.password && styles.inputError]}>
              <Lock size={20} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="Enter password"
                value={formData.password}
                onChangeText={(text) => handleInputChange('password', text)}
                secureTextEntry={!showPassword}
                placeholderTextColor="#9CA3AF"
                returnKeyType="next"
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
            {validationErrors.password && (
              <Text style={styles.errorText}>{validationErrors.password}</Text>
            )}
          </View>

          {/* Confirm Password for Store Registration */}
          {userType === 'store' && (
            <View>
              <Text style={styles.label}>Confirm Password *</Text>
              <View style={[styles.inputContainer, validationErrors.confirmPassword && styles.inputError]}>
                <Lock size={20} color="#6B7280" />
                <TextInput
                  style={styles.input}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChangeText={(text) => handleInputChange('confirmPassword', text)}
                  secureTextEntry={!showConfirmPassword}
                  placeholderTextColor="#9CA3AF"
                  returnKeyType="next"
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
              {validationErrors.confirmPassword && (
                <Text style={styles.errorText}>{validationErrors.confirmPassword}</Text>
              )}
            </View>
          )}

          {/* Email and Phone fields - different for each user type */}
          {userType === 'admin' && (
            <>
              <View>
                <Text style={styles.label}>Email Address *</Text>
                <View style={[styles.inputContainer, validationErrors.adminEmail && styles.inputError]}>
                  <Mail size={20} color="#6B7280" />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter admin email"
                    value={formData.adminEmail}
                    onChangeText={(text) => handleInputChange('adminEmail', text)}
                    placeholderTextColor="#9CA3AF"
                    keyboardType="email-address"
                    returnKeyType="next"
                  />
                </View>
                {validationErrors.adminEmail && (
                  <Text style={styles.errorText}>{validationErrors.adminEmail}</Text>
                )}
              </View>

              <View>
                <Text style={styles.label}>Cell Phone Number *</Text>
                <View style={[styles.inputContainer, validationErrors.adminPhoneNumber && styles.inputError]}>
                  <Text style={styles.phoneIcon}>📱</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter cell phone number"
                    value={formData.adminPhoneNumber}
                    onChangeText={(text) => handlePhoneChange('adminPhoneNumber', text)}
                    placeholderTextColor="#9CA3AF"
                    keyboardType="phone-pad"
                    returnKeyType="next"
                  />
                </View>
                {validationErrors.adminPhoneNumber && (
                  <Text style={styles.errorText}>{validationErrors.adminPhoneNumber}</Text>
                )}
              </View>

              {/* Confirm Password for Admin Registration */}
              <View>
                <Text style={styles.label}>Confirm Password *</Text>
                <View style={[styles.inputContainer, validationErrors.confirmPassword && styles.inputError]}>
                  <Lock size={20} color="#6B7280" />
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChangeText={(text) => handleInputChange('confirmPassword', text)}
                    secureTextEntry={!showConfirmPassword}
                    placeholderTextColor="#9CA3AF"
                    returnKeyType="done"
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
                {validationErrors.confirmPassword && (
                  <Text style={styles.errorText}>{validationErrors.confirmPassword}</Text>
                )}
              </View>
            </>
          )}

          {userType === 'driver' && (
            <>
              <View>
                <Text style={styles.label}>Email Address *</Text>
                <View style={[styles.inputContainer, validationErrors.driverEmail && styles.inputError]}>
                  <Mail size={20} color="#6B7280" />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter driver email"
                    value={formData.driverEmail}
                    onChangeText={(text) => handleInputChange('driverEmail', text)}
                    placeholderTextColor="#9CA3AF"
                    keyboardType="email-address"
                    returnKeyType="next"
                  />
                </View>
                {validationErrors.driverEmail && (
                  <Text style={styles.errorText}>{validationErrors.driverEmail}</Text>
                )}
              </View>

              <View>
                <Text style={styles.label}>Cell Phone Number *</Text>
                <View style={[styles.inputContainer, validationErrors.driverPhoneNumber && styles.inputError]}>
                  <Text style={styles.phoneIcon}>📱</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter cell phone number"
                    value={formData.driverPhoneNumber}
                    onChangeText={(text) => handlePhoneChange('driverPhoneNumber', text)}
                    placeholderTextColor="#9CA3AF"
                    keyboardType="phone-pad"
                    returnKeyType="next"
                  />
                </View>
                {validationErrors.driverPhoneNumber && (
                  <Text style={styles.errorText}>{validationErrors.driverPhoneNumber}</Text>
                )}
              </View>

              <View style={styles.inputContainer}>
                <Truck size={20} color="#6B7280" />
                <TextInput
                  style={styles.input}
                  placeholder="License Number"
                  value={formData.licenseNumber}
                  onChangeText={(text) => setFormData({...formData, licenseNumber: text})}
                  placeholderTextColor="#9CA3AF"
                  returnKeyType="next"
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
                />
              </View>

              {/* Confirm Password for Driver Registration */}
              <View>
                <Text style={styles.label}>Confirm Password *</Text>
                <View style={[styles.inputContainer, validationErrors.confirmPassword && styles.inputError]}>
                  <Lock size={20} color="#6B7280" />
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChangeText={(text) => handleInputChange('confirmPassword', text)}
                    secureTextEntry={!showConfirmPassword}
                    placeholderTextColor="#9CA3AF"
                    returnKeyType="done"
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
                {validationErrors.confirmPassword && (
                  <Text style={styles.errorText}>{validationErrors.confirmPassword}</Text>
                )}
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
                <View style={[styles.halfWidth]}>
                  <Text style={styles.label}>Street Number *</Text>
                  <View style={[styles.inputContainer, validationErrors.streetNumber && styles.inputError]}>
                    <Text style={styles.addressIcon}>🏠</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter street number"
                      value={formData.streetNumber}
                      onChangeText={(text) => handleInputChange('streetNumber', text)}
                      placeholderTextColor="#9CA3AF"
                      returnKeyType="next"
                    />
                  </View>
                  {validationErrors.streetNumber && (
                    <Text style={styles.errorText}>{validationErrors.streetNumber}</Text>
                  )}
                </View>
                <View style={[styles.halfWidth]}>
                  <Text style={styles.label}>Street Name *</Text>
                  <View style={[styles.inputContainer, validationErrors.streetName && styles.inputError]}>
                    <Text style={styles.addressIcon}>🏠</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter street name"
                      value={formData.streetName}
                      onChangeText={(text) => handleInputChange('streetName', text)}
                      placeholderTextColor="#9CA3AF"
                      returnKeyType="next"
                    />
                  </View>
                  {validationErrors.streetName && (
                    <Text style={styles.errorText}>{validationErrors.streetName}</Text>
                  )}
                </View>
              </View>

              <View>
                <Text style={styles.label}>Suburb *</Text>
                <View style={[styles.inputContainer, validationErrors.suburb && styles.inputError]}>
                  <Text style={styles.addressIcon}>🏠</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter suburb"
                    value={formData.suburb}
                    onChangeText={(text) => handleInputChange('suburb', text)}
                    placeholderTextColor="#9CA3AF"
                    returnKeyType="next"
                  />
                </View>
                {validationErrors.suburb && (
                  <Text style={styles.errorText}>{validationErrors.suburb}</Text>
                )}
              </View>

              <View style={styles.row}>
                <View style={[styles.halfWidth]}>
                  <Text style={styles.label}>City *</Text>
                  <View style={[styles.inputContainer, validationErrors.city && styles.inputError]}>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter city"
                      value={formData.city}
                      onChangeText={(text) => handleInputChange('city', text)}
                      placeholderTextColor="#9CA3AF"
                      returnKeyType="next"
                    />
                  </View>
                  {validationErrors.city && (
                    <Text style={styles.errorText}>{validationErrors.city}</Text>
                  )}
                </View>

                <View style={[styles.halfWidth]}>
                  <Text style={styles.label}>Postal Code *</Text>
                  <View style={[styles.inputContainer, validationErrors.postalCode && styles.inputError]}>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter postal code"
                      value={formData.postalCode}
                      onChangeText={(text) => handlePostalCodeChange('postalCode', text)}
                      placeholderTextColor="#9CA3AF"
                      keyboardType="numeric"
                      returnKeyType="next"
                    />
                  </View>
                  {validationErrors.postalCode && (
                    <Text style={styles.errorText}>{validationErrors.postalCode}</Text>
                  )}
                </View>
              </View>

              {/* Province Dropdown */}
              <View>
                <Text style={styles.label}>Province *</Text>
                <View style={styles.dropdownContainer}>
                  <TouchableOpacity
                    style={[styles.dropdownButton, validationErrors.province && styles.inputError]}
                    onPress={() => setShowProvinceDropdown(!showProvinceDropdown)}
                  >
                    <View style={styles.dropdownButtonContent}>
                      <Text style={styles.locationIcon}>📍</Text>
                      <Text style={styles.dropdownButtonText}>
                        {selectedProvince ? selectedProvince.label : 'Select Province'}
                      </Text>
                    </View>
                    <ChevronDown size={20} color="#6B7280" />
                  </TouchableOpacity>
                  {validationErrors.province && (
                    <Text style={styles.errorText}>{validationErrors.province}</Text>
                  )}
                </View>
                
                {showProvinceDropdown && (
                  <View style={styles.dropdownList}>
                    <ScrollView
                      showsVerticalScrollIndicator={true}
                      style={styles.dropdownScrollView}
                    >
                      {provinceOptions.map((item) => (
                        <TouchableOpacity
                          key={item.value}
                          style={[
                            styles.dropdownItem,
                            formData.province === item.value && styles.selectedDropdownItem
                          ]}
                          onPress={() => {
                            handleInputChange('province', item.value);
                            setShowProvinceDropdown(false);
                          }}
                        >
                          <Text style={[
                            styles.dropdownItemText,
                            formData.province === item.value && styles.selectedDropdownItemText
                          ]}>
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              {/* Country field */}
              <View>
                <Text style={styles.label}>Country *</Text>
                <View style={[styles.inputContainer, validationErrors.country && styles.inputError]}>
                  <Text style={styles.locationIcon}>🌍</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter country"
                    value={formData.country}
                    onChangeText={(text) => handleInputChange('country', text)}
                    placeholderTextColor="#9CA3AF"
                    returnKeyType="next"
                  />
                </View>
                {validationErrors.country && (
                  <Text style={styles.errorText}>{validationErrors.country}</Text>
                )}
              </View>

              {/* Contact fields for store registration */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Contact Person Information</Text>
              </View>

              <View style={styles.row}>
                <View style={[styles.halfWidth]}>
                  <Text style={styles.label}>First Name *</Text>
                  <View style={[styles.inputContainer, validationErrors.contactFirstName && styles.inputError]}>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter first name"
                      value={formData.contactFirstName}
                      onChangeText={(text) => handleInputChange('contactFirstName', text)}
                      placeholderTextColor="#9CA3AF"
                      returnKeyType="next"
                    />
                  </View>
                  {validationErrors.contactFirstName && (
                    <Text style={styles.errorText}>{validationErrors.contactFirstName}</Text>
                  )}
                </View>
                <View style={[styles.halfWidth]}>
                  <Text style={styles.label}>Last Name *</Text>
                  <View style={[styles.inputContainer, validationErrors.contactLastName && styles.inputError]}>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter last name"
                      value={formData.contactLastName}
                      onChangeText={(text) => handleInputChange('contactLastName', text)}
                      placeholderTextColor="#9CA3AF"
                      returnKeyType="next"
                    />
                  </View>
                  {validationErrors.contactLastName && (
                    <Text style={styles.errorText}>{validationErrors.contactLastName}</Text>
                  )}
                </View>
              </View>

              <View>
                <Text style={styles.label}>Email Address *</Text>
                <View style={[styles.inputContainer, validationErrors.contactEmail && styles.inputError]}>
                  <Mail size={20} color="#6B7280" />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter email address"
                    value={formData.contactEmail}
                    onChangeText={(text) => handleInputChange('contactEmail', text)}
                    placeholderTextColor="#9CA3AF"
                    keyboardType="email-address"
                    returnKeyType="next"
                  />
                </View>
                {validationErrors.contactEmail && (
                  <Text style={styles.errorText}>{validationErrors.contactEmail}</Text>
                )}
              </View>

              <View>
                <Text style={styles.label}>Cell Phone Number *</Text>
                <View style={[styles.inputContainer, validationErrors.contactPhone && styles.inputError]}>
                  <Text style={styles.phoneIcon}>📱</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter cell phone number"
                    value={formData.contactPhone}
                    onChangeText={(text) => handlePhoneChange('contactPhone', text)}
                    placeholderTextColor="#9CA3AF"
                    keyboardType="phone-pad"
                    returnKeyType="done"
                  />
                </View>
                {validationErrors.contactPhone && (
                  <Text style={styles.errorText}>{validationErrors.contactPhone}</Text>
                )}
              </View>
            </>
          )}

          {/* Register Button */}
          <TouchableOpacity 
            style={[styles.registerButton, loading && styles.registerButtonDisabled]} 
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.registerButtonText}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </Text>
          </TouchableOpacity>

          {/* Login Link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={goToLogin}>
              <Text style={styles.loginLink}>Sign In</Text>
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
  dropdownContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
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
    fontWeight: '500',
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    marginTop: 4,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    zIndex: 1000,
    maxHeight: 200,
  },
  dropdownScrollView: {
    maxHeight: 180,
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
    color: '#1F2937',
    fontWeight: '500',
  },
  selectedDropdownItemText: {
    color: '#92400E',
    fontWeight: '600',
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
  phoneIcon: {
    fontSize: 20,
  },
  addressIcon: {
    fontSize: 20,
  },
  locationIcon: {
    fontSize: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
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
  registerButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 24,
  },
  registerButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
    color: '#6B7280',
  },
  loginLink: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '600',
  },
});
