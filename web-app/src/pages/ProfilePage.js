import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, Edit, Lock, Eye, EyeOff, CheckCircle, RefreshCw } from 'lucide-react';
import { RetailStoreApi, AdminApi, ForgotPasswordService } from '../services';
import { ValidationHelper } from '../services/validation';
import Header from '../components/Header';

const ProfilePage = () => {
  const { user, logout, login } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    storeName: '',
    email: '',
    // Address fields
    streetNumber: '',
    streetName: '',
    suburb: '',
    city: '',
    postalCode: '',
    province: '',
    country: 'South Africa',
    // Contact person fields
    contactPersonFirstName: '',
    contactPersonLastName: '',
    contactPersonEmail: '',
    contactPersonPhone: ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Password validation
  const validatePassword = (password) => {
    const minLength = password.length >= 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password);

    return {
      minLength,
      hasUpperCase,
      hasLowerCase,
      hasNumbers,
      hasSpecialChar,
      isValid: minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar
    };
  };

  const passwordValidation = validatePassword(passwordData.newPassword);

  // Load user and store data when component mounts (like mobile app)
  useEffect(() => {
    const loadProfileData = async () => {
      if (user && user.id) {
        try {
          console.log('Loading profile data for user:', user);
          // Load store data from API (like mobile app)
          const storeData = await RetailStoreApi.read(user.id);
          console.log('Loaded store data:', storeData);
          
          if (storeData) {
            // Update the user context with fresh data
            login(storeData);
            
            const firstContactPerson = storeData.contactPersons?.[0];
            setFormData({
              storeName: storeData.storeName || '',
              email: storeData.storeEmail || storeData.email || '',
              // Address fields from database
              streetNumber: storeData.address?.streetNumber || '',
              streetName: storeData.address?.streetName || '',
              suburb: storeData.address?.suburb || '',
              city: storeData.address?.city || '',
              postalCode: storeData.address?.postalCode || '',
              province: storeData.address?.province || '',
              country: storeData.address?.country || 'South Africa',
              // Contact person fields from database
              contactPersonFirstName: firstContactPerson?.firstName || '',
              contactPersonLastName: firstContactPerson?.lastName || '',
              contactPersonEmail: firstContactPerson?.emailAddress || '',
              contactPersonPhone: firstContactPerson?.cellPhoneNumber || ''
            });
            setIsDataLoaded(true);
          }
        } catch (error) {
          console.error('Error loading profile data:', error);
          setError('Failed to load profile data');
        }
      }
    };

    loadProfileData();
  }, [user?.id]); // Only depend on user.id to prevent re-triggering

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    if (!user) {
      setError('User information not available');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('Updating store profile with data:', formData);
      
      // Prepare only the fields that have changed for partial update (like mobile app)
      const partialUpdateData = {};
      
      // Check if basic store info has changed
      if (formData.storeName !== user.storeName) {
        partialUpdateData.storeName = formData.storeName;
      }
      if (formData.email !== (user.storeEmail || user.email)) {
        partialUpdateData.storeEmail = formData.email;
      }
      
      // Check if address has changed
      const addressChanged = 
        formData.streetNumber !== user.address?.streetNumber ||
        formData.streetName !== user.address?.streetName ||
        formData.suburb !== user.address?.suburb ||
        formData.city !== user.address?.city ||
        formData.postalCode !== user.address?.postalCode ||
        formData.province !== user.address?.province ||
        formData.country !== user.address?.country;
        
      if (addressChanged) {
        partialUpdateData.address = {
          streetNumber: formData.streetNumber,
          streetName: formData.streetName,
          suburb: formData.suburb,
          city: formData.city,
          postalCode: formData.postalCode,
          province: formData.province,
          country: formData.country,
        };
      }
      
      // Check if contact person has changed
      const contactChanged = 
        formData.contactPersonFirstName !== user.contactPersons?.[0]?.firstName ||
        formData.contactPersonLastName !== user.contactPersons?.[0]?.lastName ||
        formData.contactPersonEmail !== user.contactPersons?.[0]?.emailAddress ||
        formData.contactPersonPhone !== user.contactPersons?.[0]?.cellPhoneNumber;
        
      if (contactChanged) {
        partialUpdateData.contactPersons = user.contactPersons?.map((contact, index) => 
          index === 0 ? {
            contactPersonId: contact.contactPersonId,
            firstName: formData.contactPersonFirstName,
            lastName: formData.contactPersonLastName,
            emailAddress: formData.contactPersonEmail,
            cellPhoneNumber: formData.contactPersonPhone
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
        setSuccess('No changes detected to update.');
        setIsEditing(false);
        return;
      }
      
      console.log('Sending partial update request to backend:', partialUpdateData);
      
      // Call the partial update API endpoint (like mobile app)
      const updatedData = await RetailStoreApi.partialUpdate(user.storeId || user.id, partialUpdateData);
      console.log('Store updated successfully via partial update API:', updatedData);
      
      // Update the context with the new data
      login(updatedData);
      
      setIsEditing(false);
      setSuccess('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      setError(`Failed to update profile: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        setError('New passwords do not match');
        setLoading(false);
        return;
      }

      if (!passwordValidation.isValid) {
        setError('Password must be at least 8 characters with uppercase, lowercase, number, and special character');
        setLoading(false);
        return;
      }

      // Use the forgot password service to change password
      const email = user.storeEmail || user.email;
      const userType = user.role === 'ADMIN' ? 'admin' : 'store';
      
      // For now, we'll use a simple approach - in a real app, you'd want to verify current password first
      const response = await ForgotPasswordService.changePassword(
        email,
        passwordData.newPassword,
        passwordData.confirmPassword,
        userType
      );
      
      if (response.success) {
        setSuccess('Password updated successfully!');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setShowPasswordForm(false);
      } else {
        setError('Failed to update password');
      }
    } catch (error) {
      console.error('Password update error:', error);
      setError(error.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  // Function to refresh user and store data (like mobile app)
  const refreshProfileData = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      console.log('Refreshing profile data for user ID:', user.id);
      
      // Refresh store data from API
      const refreshedStore = await RetailStoreApi.read(user.id);
      console.log('Refreshed store data:', refreshedStore);
      
      if (refreshedStore) {
        // Update the user context with fresh data
        login(refreshedStore);
        
        const firstContactPerson = refreshedStore.contactPersons?.[0];
        setFormData({
          storeName: refreshedStore.storeName || '',
          email: refreshedStore.storeEmail || refreshedStore.email || '',
          // Address fields from database
          streetNumber: refreshedStore.address?.streetNumber || '',
          streetName: refreshedStore.address?.streetName || '',
          suburb: refreshedStore.address?.suburb || '',
          city: refreshedStore.address?.city || '',
          postalCode: refreshedStore.address?.postalCode || '',
          province: refreshedStore.address?.province || '',
          country: refreshedStore.address?.country || 'South Africa',
          // Contact person fields from database
          contactPersonFirstName: firstContactPerson?.firstName || '',
          contactPersonLastName: firstContactPerson?.lastName || '',
          contactPersonEmail: firstContactPerson?.emailAddress || '',
          contactPersonPhone: firstContactPerson?.cellPhoneNumber || ''
        });
        setIsDataLoaded(true);
        setSuccess('Profile data refreshed successfully');
      }
    } catch (error) {
      console.error('Error refreshing profile data:', error);
      setError('Failed to refresh profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Show loading state if user data is not loaded
  if (!user && !isDataLoaded) {
    return (
      <div className="App">
        <Header />
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Header />
      
      <div className="container">
        <div className="profile-container">
          <div className="profile-header">
            <div className="profile-avatar">
              <User size={48} color="#F59E0B" />
            </div>
            <div className="profile-info">
              <h2>{user?.storeName || user?.username}</h2>
              <p>{user?.role === 'ADMIN' ? 'Admin Account' : 'Retail Store Account'}</p>
            </div>
            <div className="profile-actions-header">
              {!isEditing && (
                <button 
                  className="btn btn-secondary"
                  onClick={refreshProfileData}
                  disabled={loading}
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              )}
              <button 
                className="btn btn-secondary"
                onClick={() => setIsEditing(!isEditing)}
                disabled={loading}
              >
                <Edit size={16} />
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
              <button 
                className="btn btn-outline"
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                disabled={loading}
              >
                <Lock size={16} />
                Change Password
              </button>
            </div>
          </div>

          {/* Error and Success Messages */}
          {error && (
            <div className="alert alert-error">
              <span className="alert-icon">⚠️</span>
              {error}
            </div>
          )}
          
          {success && (
            <div className="alert alert-success">
              <span className="alert-icon">✅</span>
              {success}
            </div>
          )}

          <div className="profile-content">
            <div className="profile-section">
              <h3>Account Information</h3>
              
              {isEditing ? (
                <form className="profile-form">
                  <div className="form-group">
                    <label htmlFor="storeName">Store Name</label>
                    <input
                      type="text"
                      id="storeName"
                      name="storeName"
                      value={formData.storeName}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="form-input"
                    />
                  </div>
                  
                  {/* Address Fields */}
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="streetNumber">Street Number</label>
                      <input
                        type="text"
                        id="streetNumber"
                        name="streetNumber"
                        value={formData.streetNumber}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="Street Number"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="streetName">Street Name</label>
                      <input
                        type="text"
                        id="streetName"
                        name="streetName"
                        value={formData.streetName}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="Street Name"
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="suburb">Suburb</label>
                      <input
                        type="text"
                        id="suburb"
                        name="suburb"
                        value={formData.suburb}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="Suburb"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="city">City</label>
                      <input
                        type="text"
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="City"
                      />
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="postalCode">Postal Code</label>
                      <input
                        type="text"
                        id="postalCode"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="Postal Code"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="province">Province</label>
                      <input
                        type="text"
                        id="province"
                        name="province"
                        value={formData.province}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="Province"
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="country">Country</label>
                    <input
                      type="text"
                      id="country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="Country"
                    />
                  </div>
                  
                  {/* Contact Person Fields */}
                  <div className="profile-section">
                    <h3>Contact Person Details</h3>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="contactPersonFirstName">First Name</label>
                        <input
                          type="text"
                          id="contactPersonFirstName"
                          name="contactPersonFirstName"
                          value={formData.contactPersonFirstName}
                          onChange={handleChange}
                          className="form-input"
                          placeholder="First Name"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="contactPersonLastName">Last Name</label>
                        <input
                          type="text"
                          id="contactPersonLastName"
                          name="contactPersonLastName"
                          value={formData.contactPersonLastName}
                          onChange={handleChange}
                          className="form-input"
                          placeholder="Last Name"
                        />
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="contactPersonEmail">Email Address</label>
                        <input
                          type="email"
                          id="contactPersonEmail"
                          name="contactPersonEmail"
                          value={formData.contactPersonEmail}
                          onChange={handleChange}
                          className="form-input"
                          placeholder="Email Address"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="contactPersonPhone">Cell Phone Number</label>
                        <input
                          type="tel"
                          id="contactPersonPhone"
                          name="contactPersonPhone"
                          value={formData.contactPersonPhone}
                          onChange={handleChange}
                          className="form-input"
                          placeholder="Cell Phone Number"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="form-actions">
                    <button 
                      type="button"
                      className="btn btn-primary"
                      onClick={handleSave}
                    >
                      Save Changes
                    </button>
                    <button 
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profile-details">
                  <div className="detail-row">
                    <span className="detail-label">Store Name:</span>
                    <span className="detail-value">{user?.storeName || 'N/A'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Email:</span>
                    <span className="detail-value">{user?.storeEmail || user?.email || 'N/A'}</span>
                  </div>
                  {/* Address Fields - Individual Display */}
                  <div className="profile-section">
                    <h3>Store Address</h3>
                    <div className="detail-row">
                      <span className="detail-label">Street Number:</span>
                      <span className="detail-value">{user?.address?.streetNumber || 'N/A'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Street Name:</span>
                      <span className="detail-value">{user?.address?.streetName || 'N/A'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Suburb:</span>
                      <span className="detail-value">{user?.address?.suburb || 'N/A'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">City:</span>
                      <span className="detail-value">{user?.address?.city || 'N/A'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Postal Code:</span>
                      <span className="detail-value">{user?.address?.postalCode || 'N/A'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Province:</span>
                      <span className="detail-value">{user?.address?.province || 'N/A'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Country:</span>
                      <span className="detail-value">{user?.address?.country || 'N/A'}</span>
                    </div>
                  </div>
                  
                  {/* Contact Person Information */}
                  <div className="profile-section">
                    <h3>Contact Person Details</h3>
                    <div className="detail-row">
                      <span className="detail-label">Name:</span>
                      <span className="detail-value">
                        {user?.contactPersons?.[0]?.firstName && user?.contactPersons?.[0]?.lastName 
                          ? `${user.contactPersons[0].firstName} ${user.contactPersons[0].lastName}`
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Email:</span>
                      <span className="detail-value">{user?.contactPersons?.[0]?.emailAddress || 'N/A'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Phone:</span>
                      <span className="detail-value">{user?.contactPersons?.[0]?.cellPhoneNumber || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Password Change Section */}
            {showPasswordForm && (
              <div className="profile-section">
                <h3>Change Password</h3>
                <form onSubmit={handlePasswordUpdate} className="password-form">
                  <div className="form-group">
                    <label htmlFor="currentPassword">
                      <Lock size={16} />
                      Current Password
                    </label>
                    <div className="password-input-container">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        id="currentPassword"
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        className="form-input"
                        placeholder="Enter current password"
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      >
                        {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="newPassword">
                      <Lock size={16} />
                      New Password
                    </label>
                    <div className="password-input-container">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        id="newPassword"
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="form-input"
                        placeholder="Enter new password"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Password Requirements */}
                  {passwordData.newPassword && (
                    <div className="password-requirements">
                      <h4>Password Requirements:</h4>
                      <div className="requirement-item">
                        <CheckCircle 
                          size={16} 
                          color={passwordValidation.minLength ? '#10B981' : '#6B7280'} 
                        />
                        <span className={passwordValidation.minLength ? 'requirement-valid' : 'requirement-invalid'}>
                          At least 8 characters
                        </span>
                      </div>
                      <div className="requirement-item">
                        <CheckCircle 
                          size={16} 
                          color={passwordValidation.hasUpperCase ? '#10B981' : '#6B7280'} 
                        />
                        <span className={passwordValidation.hasUpperCase ? 'requirement-valid' : 'requirement-invalid'}>
                          One uppercase letter
                        </span>
                      </div>
                      <div className="requirement-item">
                        <CheckCircle 
                          size={16} 
                          color={passwordValidation.hasLowerCase ? '#10B981' : '#6B7280'} 
                        />
                        <span className={passwordValidation.hasLowerCase ? 'requirement-valid' : 'requirement-invalid'}>
                          One lowercase letter
                        </span>
                      </div>
                      <div className="requirement-item">
                        <CheckCircle 
                          size={16} 
                          color={passwordValidation.hasNumbers ? '#10B981' : '#6B7280'} 
                        />
                        <span className={passwordValidation.hasNumbers ? 'requirement-valid' : 'requirement-invalid'}>
                          One number
                        </span>
                      </div>
                      <div className="requirement-item">
                        <CheckCircle 
                          size={16} 
                          color={passwordValidation.hasSpecialChar ? '#10B981' : '#6B7280'} 
                        />
                        <span className={passwordValidation.hasSpecialChar ? 'requirement-valid' : 'requirement-invalid'}>
                          One special character
                        </span>
                      </div>
                    </div>
                  )}
                  
                  <div className="form-group">
                    <label htmlFor="confirmPassword">
                      <Lock size={16} />
                      Confirm New Password
                    </label>
                    <div className="password-input-container">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        id="confirmPassword"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="form-input"
                        placeholder="Confirm new password"
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  
                  <div className="form-actions">
                    <button 
                      type="submit"
                      className={`btn btn-primary ${(!passwordValidation.isValid || passwordData.newPassword !== passwordData.confirmPassword) ? 'btn-disabled' : ''}`}
                      disabled={loading || !passwordValidation.isValid || passwordData.newPassword !== passwordData.confirmPassword}
                    >
                      {loading ? (
                        <>
                          <div className="loading-spinner"></div>
                          Updating Password...
                        </>
                      ) : (
                        'Update Password'
                      )}
                    </button>
                    <button 
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setShowPasswordForm(false);
                        setPasswordData({
                          currentPassword: '',
                          newPassword: '',
                          confirmPassword: ''
                        });
                        setError('');
                        setSuccess('');
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="profile-actions">
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/orders')}
              >
                View Orders
              </button>
              <button 
                className="btn btn-secondary"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
