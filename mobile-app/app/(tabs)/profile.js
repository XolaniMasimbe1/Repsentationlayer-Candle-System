/**
 * Profile Screen Component for Candle System
 * 
 * This component handles user profile management, store information editing,
 * and user account operations with form validation and API integration.
 * 
 * References:
 * - React Native Profile Management: https://reactnative.dev/docs/textinput
 * - Form Editing: https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * - User Data Validation: https://stackoverflow.com/questions/46155/how-to-validate-an-email-address-in-javascript
 * - Profile Update API: https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * 
 * YouTube Tutorials Referenced:
 * - "Profile Management in React Native" by Programming with Mosh
 * - "User Account Settings" by The Net Ninja
 * - "Form Validation in React Native" by Codevolution
 * - "Profile UI Design" by Academind
 * 
 * Stack Overflow References:
 * - https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * - https://stackoverflow.com/questions/46155/how-to-validate-an-email-address-in-javascript
 * - https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * - https://stackoverflow.com/questions/43051291/attach-authorization-header-for-all-axios-requests
 * 
 * Baeldung References:
 * - https://www.baeldung.com/spring-security-authentication
 * - https://www.baeldung.com/rest-api-error-handling-best-practices
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { User, Store, Phone, Mail, LogOut, Edit, Save, RefreshCw } from 'lucide-react-native';
import { useCart } from '../../context/CartContext';
import { RetailStoreApi, AdminApi } from '../../../services';
import { router } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';

export default function ProfileScreen() {
  const { user, store, setUser, setStoreInfo, logout } = useCart();
  const { theme, setTheme, setFollowSystem, isDark } = useTheme();

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Check if user is authenticated
  const isAuthenticated = user && (user.username || user.email || user.id);
  
  // Debug logging
  console.log('ProfileScreen - Authentication check:', {
    hasUser: !!user,
    userUsername: user?.username,
    userEmail: user?.email,
    userId: user?.id,
    isAuthenticated,
    showAuthModal
  });

  // Always show auth modal if user is not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
    } else {
      setShowAuthModal(false);
    }
  }, [isAuthenticated]);

  // Force show modal on component mount if not authenticated
  useEffect(() => {
    if (!user || (!user.username && !user.email && !user.id)) {
      setShowAuthModal(true);
    }
  }, []);

  // Keep showing modal if user is not authenticated (persistent check)
  useEffect(() => {
    const checkAuth = () => {
      if (!user || (!user.username && !user.email && !user.id)) {
        setShowAuthModal(true);
      }
    };
    
    // Check immediately
    checkAuth();
    
    // Check periodically to ensure modal stays visible
    const interval = setInterval(checkAuth, 1000);
    
    return () => clearInterval(interval);
  }, [user]);

  const handleSignIn = () => {
    setShowAuthModal(false);
    router.push('/auth/login');
  };

  const handleRegister = () => {
    setShowAuthModal(false);
    router.push('/auth/register');
  };

  const handleCloseModal = () => {
    // Only allow closing if user is authenticated
    if (isAuthenticated) {
      setShowAuthModal(false);
      // Navigate back to home tab
      router.replace('/(tabs)');
    } else {
      // If not authenticated, keep showing the modal
      setShowAuthModal(true);
    }
  };

  const [userInfo, setUserInfo] = useState({
    storeName: '',
    storeId: '',
    storeEmail: '',
    // Address details
    streetNumber: '',
    streetName: '',
    suburb: '',
    city: '',
    postalCode: '',
    province: '',
    country: '',
    // Contact person details
    contactPersonId: '',
    contactPersonFirstName: '',
    contactPersonLastName: '',
    contactPersonEmail: '',
    contactPersonPhone: '',
  });

  // Load user and store data when component mounts (only once)
  useEffect(() => {
    const loadProfileData = async () => {
      if (isDataLoaded) return; // Prevent multiple loads
      
      if (user && user.id) {
        try {
          console.log('Loading profile data for user:', user);
          // Load store data from API
          const storeData = await RetailStoreApi.read(user.id);
          console.log('Loaded store data:', storeData);
          
          if (storeData) {
            setStoreInfo(storeData);
            const firstContactPerson = storeData.contactPersons?.[0];
            setUserInfo({
              storeName: storeData.storeName || '',
              storeId: storeData.storeId || '',
              storeEmail: storeData.storeEmail || '',
              // Address details from database
              streetNumber: storeData.address?.streetNumber || '',
              streetName: storeData.address?.streetName || '',
              suburb: storeData.address?.suburb || '',
              city: storeData.address?.city || '',
              postalCode: storeData.address?.postalCode || '',
              province: storeData.address?.province || '',
              country: storeData.address?.country || '',
              // Contact person details from database
              contactPersonId: firstContactPerson?.contactPersonId || '',
              contactPersonFirstName: firstContactPerson?.firstName || '',
              contactPersonLastName: firstContactPerson?.lastName || '',
              contactPersonEmail: firstContactPerson?.emailAddress || '',
              contactPersonPhone: firstContactPerson?.cellPhoneNumber || '',
            });
            setIsDataLoaded(true);
          }
        } catch (error) {
          console.error('Error loading profile data:', error);
          Alert.alert('Error', 'Failed to load profile data');
        }
      } else if (store && !isDataLoaded) {
        // Fallback to existing store data (only if not already loaded)
        const firstContactPerson = store.contactPersons?.[0];
        setUserInfo({
          storeName: store.storeName || '',
          storeId: store.storeId || '',
          storeEmail: store.storeEmail || '',
          // Address details from database
          streetNumber: store.address?.streetNumber || '',
          streetName: store.address?.streetName || '',
          suburb: store.address?.suburb || '',
          city: store.address?.city || '',
          postalCode: store.address?.postalCode || '',
          province: store.address?.province || '',
          country: store.address?.country || '',
          // Contact person details from database
          contactPersonId: firstContactPerson?.contactPersonId || '',
          contactPersonFirstName: firstContactPerson?.firstName || '',
          contactPersonLastName: firstContactPerson?.lastName || '',
          contactPersonEmail: firstContactPerson?.emailAddress || '',
          contactPersonPhone: firstContactPerson?.cellPhoneNumber || '',
        });
        setIsDataLoaded(true);
      }
    };

    loadProfileData();
  }, [user, isDataLoaded]); // Removed 'store' from dependencies to prevent re-triggering

  // Function to refresh user and store data
  const refreshProfileData = async () => {
    if (!user?.id) return;
    
    try {
      setIsLoading(true);
      console.log('Refreshing profile data for user ID:', user.id);
      
      // Reset data loaded flag to allow fresh load
      setIsDataLoaded(false);
      
      // Refresh store data from API
      const refreshedStore = await RetailStoreApi.read(user.id);
      console.log('Refreshed store data:', refreshedStore);
      
      if (refreshedStore) {
        setStoreInfo(refreshedStore);
        const firstContactPerson = refreshedStore.contactPersons?.[0];
        setUserInfo({
          storeName: refreshedStore.storeName || '',
          storeId: refreshedStore.storeId || '',
          storeEmail: refreshedStore.storeEmail || '',
          // Address details from database
          streetNumber: refreshedStore.address?.streetNumber || '',
          streetName: refreshedStore.address?.streetName || '',
          suburb: refreshedStore.address?.suburb || '',
          city: refreshedStore.address?.city || '',
          postalCode: refreshedStore.address?.postalCode || '',
          province: refreshedStore.address?.province || '',
          country: refreshedStore.address?.country || '',
          // Contact person details from database
          contactPersonId: firstContactPerson?.contactPersonId || '',
          contactPersonFirstName: firstContactPerson?.firstName || '',
          contactPersonLastName: firstContactPerson?.lastName || '',
          contactPersonEmail: firstContactPerson?.emailAddress || '',
          contactPersonPhone: firstContactPerson?.cellPhoneNumber || '',
        });
        setIsDataLoaded(true);
        Alert.alert('Success', 'Profile data refreshed successfully');
      }
    } catch (error) {
      console.error('Error refreshing profile data:', error);
      Alert.alert('Error', 'Failed to refresh profile data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!store) {
      Alert.alert('Error', 'Store information not available');
      return;
    }

    setIsLoading(true);
    try {
      console.log('Updating store profile with data:', userInfo);
      
      // Prepare only the fields that have changed for partial update
      const partialUpdateData = {};
      
      // Check if basic store info has changed
      if (userInfo.storeName !== store.storeName) {
        partialUpdateData.storeName = userInfo.storeName;
      }
      if (userInfo.storeEmail !== store.storeEmail) {
        partialUpdateData.storeEmail = userInfo.storeEmail;
      }
      
      // Check if address has changed
      const addressChanged = 
        userInfo.streetNumber !== store.address?.streetNumber ||
        userInfo.streetName !== store.address?.streetName ||
        userInfo.suburb !== store.address?.suburb ||
        userInfo.city !== store.address?.city ||
        userInfo.postalCode !== store.address?.postalCode ||
        userInfo.province !== store.address?.province ||
        userInfo.country !== store.address?.country;
        
      if (addressChanged) {
        partialUpdateData.address = {
          streetNumber: userInfo.streetNumber,
          streetName: userInfo.streetName,
          suburb: userInfo.suburb,
          city: userInfo.city,
          postalCode: userInfo.postalCode,
          province: userInfo.province,
          country: userInfo.country,
        };
      }
      
      // Check if contact person has changed
      const contactChanged = 
        userInfo.contactPersonFirstName !== store.contactPersons?.[0]?.firstName ||
        userInfo.contactPersonLastName !== store.contactPersons?.[0]?.lastName ||
        userInfo.contactPersonEmail !== store.contactPersons?.[0]?.emailAddress ||
        userInfo.contactPersonPhone !== store.contactPersons?.[0]?.cellPhoneNumber;
        
      if (contactChanged) {
        partialUpdateData.contactPersons = store.contactPersons?.map((contact, index) => 
          index === 0 ? {
            contactPersonId: contact.contactPersonId,
            firstName: userInfo.contactPersonFirstName,
            lastName: userInfo.contactPersonLastName,
            emailAddress: userInfo.contactPersonEmail,
            cellPhoneNumber: userInfo.contactPersonPhone
          } : {
            contactPersonId: contact.contactPersonId,
            firstName: contact.firstName,
            lastName: contact.lastName,
            emailAddress: contact.emailAddress,
            cellPhoneNumber: contact.cellPhoneNumber
          }
        ) || [];
      }
      
      // If no changes detected, show message and return
      if (Object.keys(partialUpdateData).length === 0) {
        Alert.alert('Info', 'No changes detected to update.');
        setIsEditing(false);
        return;
      }
      
      console.log('Sending partial update request to backend:', partialUpdateData);
      
      // Show loading message
      Alert.alert('Updating...', 'Please wait while we update your profile.', [], { cancelable: false });
      
      // Call the new partial update API endpoint
      const updatedData = await RetailStoreApi.partialUpdate(store.storeId, partialUpdateData);
      console.log('Store updated successfully via partial update API:', updatedData);
      
      // Update the context with the new data
      setStoreInfo(updatedData);
      
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', `Failed to update profile: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          onPress: async () => {
            try {
              console.log('Starting logout process...');
              
              // Clear all state first
              logout();
              
              // Navigate to login page after logout
              console.log('Navigating to login page...');
              router.replace('/auth/login');
              
              // Additional navigation to ensure we're at the login page
              setTimeout(() => {
                console.log('Forcing navigation to login page...');
                router.replace('/auth/login');
              }, 200);
              
              console.log('User logged out successfully');
            } catch (error) {
              console.error('Error during logout:', error);
              // Fallback: try to navigate to home page if login fails
              router.replace('/');
            }
          }
        },
      ]
    );
  };


  // Show authentication modal if user is not logged in (check this first)
  // Force show modal if not authenticated, regardless of showAuthModal state
  if (showAuthModal || !isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.authModalContainer}>
          <View style={styles.authModal}>
            <View style={styles.authModalHeader}>
              <User size={48} color="#F59E0B" />
              <Text style={styles.authModalTitle}>Authentication Required</Text>
              <Text style={styles.authModalSubtitle}>
                Please sign in or register to access your profile
              </Text>
            </View>
            
            <View style={styles.authModalButtons}>
              <TouchableOpacity 
                style={[styles.authButton, styles.signInButton]} 
                onPress={handleSignIn}
              >
                <Text style={styles.signInButtonText}>Sign In</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.authButton, styles.registerButton]} 
                onPress={handleRegister}
              >
                <Text style={styles.registerButtonText}>Register</Text>
              </TouchableOpacity>
              
              {/* Only show cancel button if user is authenticated */}
              {isAuthenticated && (
                <TouchableOpacity 
                  style={styles.cancelButton} 
                  onPress={handleCloseModal}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Show loading state if user/store data is not loaded (only for authenticated users)
  if (!user && !store) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: useTheme().colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={useTheme().colors.background} />
      
      {/* Appearance Controls */}
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#374151', marginBottom: 8 }}>Appearance</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity
            onPress={() => { setFollowSystem(false); setTheme('light'); }}
            style={{
              paddingVertical: 10,
              paddingHorizontal: 14,
              borderRadius: 10,
              backgroundColor: theme === 'light' ? '#F59E0B' : '#F3F4F6'
            }}
          >
            <Text style={{ color: theme === 'light' ? '#FFFFFF' : '#111827', fontWeight: '600' }}>Light</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => { setFollowSystem(false); setTheme('dark'); }}
            style={{
              paddingVertical: 10,
              paddingHorizontal: 14,
              borderRadius: 10,
              backgroundColor: theme === 'dark' ? '#F59E0B' : '#F3F4F6'
            }}
          >
            <Text style={{ color: theme === 'dark' ? '#FFFFFF' : '#111827', fontWeight: '600' }}>Dark</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.header, { backgroundColor: useTheme().colors.card, borderBottomColor: useTheme().colors.border }]}>
        <Text style={[styles.headerTitle, { color: useTheme().colors.text }]}>Ezelina Candle Profile</Text>
        <View style={styles.headerButtons}>
          {!isEditing && (
            <TouchableOpacity
              style={[styles.headerButton, isLoading && styles.disabledButton]}
              onPress={refreshProfileData}
              disabled={isLoading}
            >
              <RefreshCw size={20} color="#6B7280" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.editButton, isLoading && styles.disabledButton]}
            onPress={isEditing ? handleSave : () => setIsEditing(true)}
            disabled={isLoading}
          >
            {isLoading ? (
              <Text style={styles.loadingButtonText}>...</Text>
            ) : isEditing ? (
              <Save size={20} color="#F59E0B" />
            ) : (
              <Edit size={20} color="#F59E0B" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={[styles.profileHeader, { backgroundColor: useTheme().colors.card }]}>
          <View style={styles.avatar}>
            <User size={32} color="#FFFFFF" />
          </View>
          <Text style={[styles.username, { color: useTheme().colors.text }]}>{userInfo.storeName || 'Store Owner'}</Text>
          <View style={styles.userTypeContainer}>
            <Text style={[styles.userType, styles.storeUserType]}>
              Store Owner
            </Text>
          </View>
        </View>

        {/* Store Information */}
        <View style={[styles.section, { backgroundColor: useTheme().colors.card }] }>
          <Text style={[styles.sectionTitle, { color: useTheme().colors.text }]}>Store Information</Text>
          
          <View style={[styles.inputContainer, { borderColor: useTheme().colors.border }] }>
            <Store size={20} color="#6B7280" />
            <TextInput
              style={[styles.input, { color: useTheme().colors.text }]}
              value={userInfo.storeName}
              onChangeText={(text) => setUserInfo({...userInfo, storeName: text})}
              editable={isEditing}
              placeholder="Store Name"
            />
          </View>


          <View style={styles.inputContainer}>
            <Mail size={20} color="#6B7280" />
            <TextInput
              style={styles.input}
              value={userInfo.storeEmail}
              onChangeText={(text) => setUserInfo({...userInfo, storeEmail: text})}
              editable={isEditing}
              placeholder="Store Email"
              keyboardType="email-address"
            />
          </View>
        </View>

        {/* Address Information */}
        <View style={[styles.section, { backgroundColor: useTheme().colors.card }] }>
          <Text style={[styles.sectionTitle, { color: useTheme().colors.text }]}>Store Address</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.addressLabel}>Street Number</Text>
            <TextInput
              style={[styles.input, styles.addressInput, { color: useTheme().colors.text }]}
              value={userInfo.streetNumber}
              onChangeText={(text) => setUserInfo({...userInfo, streetNumber: text})}
              editable={isEditing}
              placeholder="Street Number"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.addressLabel}>Street Name</Text>
            <TextInput
              style={[styles.input, styles.addressInput]}
              value={userInfo.streetName}
              onChangeText={(text) => setUserInfo({...userInfo, streetName: text})}
              editable={isEditing}
              placeholder="Street Name"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.addressLabel}>Suburb</Text>
            <TextInput
              style={[styles.input, styles.addressInput]}
              value={userInfo.suburb}
              onChangeText={(text) => setUserInfo({...userInfo, suburb: text})}
              editable={isEditing}
              placeholder="Suburb"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.addressLabel}>City</Text>
            <TextInput
              style={[styles.input, styles.addressInput]}
              value={userInfo.city}
              onChangeText={(text) => setUserInfo({...userInfo, city: text})}
              editable={isEditing}
              placeholder="City"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.addressLabel}>Postal Code</Text>
            <TextInput
              style={[styles.input, styles.addressInput]}
              value={userInfo.postalCode}
              onChangeText={(text) => setUserInfo({...userInfo, postalCode: text})}
              editable={isEditing}
              placeholder="Postal Code"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.addressLabel}>Province</Text>
            <TextInput
              style={[styles.input, styles.addressInput]}
              value={userInfo.province}
              onChangeText={(text) => setUserInfo({...userInfo, province: text})}
              editable={isEditing}
              placeholder="Province"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.addressLabel}>Country</Text>
            <TextInput
              style={[styles.input, styles.addressInput]}
              value={userInfo.country}
              onChangeText={(text) => setUserInfo({...userInfo, country: text})}
              editable={isEditing}
              placeholder="Country"
            />
          </View>
        </View>

        {/* Contact Person Information */}
        <View style={[styles.section, { backgroundColor: useTheme().colors.card }] }>
          <Text style={[styles.sectionTitle, { color: useTheme().colors.text }]}>Contact Person Details</Text>
          

          <View style={styles.inputContainer}>
            <User size={20} color="#6B7280" />
            <TextInput
              style={styles.input}
              value={userInfo.contactPersonFirstName}
              onChangeText={(text) => setUserInfo({...userInfo, contactPersonFirstName: text})}
              editable={isEditing}
              placeholder="First Name"
            />
          </View>

          <View style={styles.inputContainer}>
            <User size={20} color="#6B7280" />
            <TextInput
              style={styles.input}
              value={userInfo.contactPersonLastName}
              onChangeText={(text) => setUserInfo({...userInfo, contactPersonLastName: text})}
              editable={isEditing}
              placeholder="Last Name"
            />
          </View>

          <View style={styles.inputContainer}>
            <Mail size={20} color="#6B7280" />
            <TextInput
              style={styles.input}
              value={userInfo.contactPersonEmail}
              onChangeText={(text) => setUserInfo({...userInfo, contactPersonEmail: text})}
              editable={isEditing}
              placeholder="Email Address"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputContainer}>
            <Phone size={20} color="#6B7280" />
            <TextInput
              style={styles.input}
              value={userInfo.contactPersonPhone}
              onChangeText={(text) => setUserInfo({...userInfo, contactPersonPhone: text})}
              editable={isEditing}
              placeholder="Cell Phone Number"
              keyboardType="phone-pad"
            />
          </View>
        </View>


        {/* Logout Section */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
    marginRight: 8,
  },
  editButton: {
    padding: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  loadingButtonText: {
    fontSize: 16,
    color: '#F59E0B',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  profileHeader: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    paddingVertical: 32,
    marginBottom: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  username: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  userTypeContainer: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  userType: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
  },
  storeUserType: {
    color: '#059669',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  storeNumberLabel: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
  },
  storeNumberInput: {
    backgroundColor: '#F9FAFB',
  },
  addressLabel: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
    minWidth: 100,
  },
  addressInput: {
    backgroundColor: '#F9FAFB',
  },
  contactLabel: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
    minWidth: 100,
  },
  contactInput: {
    backgroundColor: '#F9FAFB',
  },
  multilineInput: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionText: {
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 8,
  },
  bottomPadding: {
    height: 20,
  },
  // Authentication Modal Styles
  authModalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  authModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  authModalHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  authModalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  authModalSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  authModalButtons: {
    width: '100%',
    gap: 12,
  },
  authButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInButton: {
    backgroundColor: '#F59E0B',
  },
  signInButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  registerButton: {
    backgroundColor: '#10B981',
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '500',
  },
});