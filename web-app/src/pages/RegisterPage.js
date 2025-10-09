import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RetailStoreApi } from '../services';
import Header from '../components/Header';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    // Store Information
    storeName: '',
    storeEmail: '',
    password: '',
    confirmPassword: '',
    
    // Address Information
    streetNumber: '',
    streetName: '',
    suburb: '',
    city: '',
    postalCode: '',
    province: '',
    country: 'South Africa',
    
    // Contact Person Information
    firstName: '',
    lastName: '',
    email: '',
    cellPhoneNumber: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      // Structure the data to match backend expectations
      const storeData = {
        storeName: formData.storeName,
        storeEmail: formData.storeEmail,
        passwordHash: formData.password,
        address: {
          streetNumber: formData.streetNumber,
          streetName: formData.streetName,
          suburb: formData.suburb,
          city: formData.city,
          postalCode: formData.postalCode,
          province: formData.province,
          country: formData.country
        },
        contactPersons: [{
          firstName: formData.firstName,
          lastName: formData.lastName,
          emailAddress: formData.email,
          cellPhoneNumber: formData.cellPhoneNumber
        }]
      };

      const response = await RetailStoreApi.createCompleteStore(storeData);
      if (response) {
        login(response);
        navigate('/');
      } else {
        setError('Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <Header />
      
      <div className="container">
        <div className="registration-container">
          <div className="registration-card">
            <div className="registration-header">
              <h2>Create Your Store Account</h2>
              <p>Join the Ezelina Candle family and start your journey</p>
            </div>
            
            {error && (
              <div className="error-message">
                <i className="error-icon">⚠️</i>
                {error}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="registration-form">
              {/* Store Information Section */}
              <div className="form-section">
                <div className="section-header">
                  <div className="section-icon">🏪</div>
                  <h3>Store Information</h3>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="storeName">
                      <span className="label-icon">🏷️</span>
                      Store Name *
                    </label>
                    <input
                      type="text"
                      id="storeName"
                      name="storeName"
                      value={formData.storeName}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter your store name"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="storeEmail">
                      <span className="label-icon">📧</span>
                      Store Email *
                    </label>
                    <input
                      type="email"
                      id="storeEmail"
                      name="storeEmail"
                      value={formData.storeEmail}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter your store email"
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="password">
                      <span className="label-icon">🔒</span>
                      Password *
                    </label>
                    <div className="password-input-container">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        className="form-input"
                        placeholder="Create a secure password"
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="confirmPassword">
                      <span className="label-icon">🔐</span>
                      Confirm Password *
                    </label>
                    <div className="password-input-container">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        className="form-input"
                        placeholder="Confirm your password"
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
                </div>
              </div>
              
              {/* Address Information Section */}
              <div className="form-section">
                <div className="section-header">
                  <div className="section-icon">📍</div>
                  <h3>Address Information</h3>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="streetNumber">
                      <span className="label-icon">🏠</span>
                      Street Number *
                    </label>
                    <input
                      type="text"
                      id="streetNumber"
                      name="streetNumber"
                      value={formData.streetNumber}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter street number"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="streetName">
                      <span className="label-icon">🛣️</span>
                      Street Name *
                    </label>
                    <input
                      type="text"
                      id="streetName"
                      name="streetName"
                      value={formData.streetName}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter street name"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label htmlFor="suburb">
                    <span className="label-icon">🏘️</span>
                    Suburb *
                  </label>
                  <input
                    type="text"
                    id="suburb"
                    name="suburb"
                    value={formData.suburb}
                    onChange={handleChange}
                    required
                    className="form-input"
                    placeholder="Enter suburb"
                  />
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="city">
                      <span className="label-icon">🏙️</span>
                      City *
                    </label>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter city"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="postalCode">
                      <span className="label-icon">📮</span>
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      id="postalCode"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter postal code"
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="province">
                      <span className="label-icon">🗺️</span>
                      Province *
                    </label>
                    <select
                      id="province"
                      name="province"
                      value={formData.province}
                      onChange={handleChange}
                      required
                      className="form-input"
                    >
                      <option value="">Select Province</option>
                      <option value="WESTERN_CAPE">Western Cape</option>
                      <option value="EASTERN_CAPE">Eastern Cape</option>
                      <option value="NORTHERN_CAPE">Northern Cape</option>
                      <option value="FREE_STATE">Free State</option>
                      <option value="KWAZULU_NATAL">KwaZulu-Natal</option>
                      <option value="NORTH_WEST">North West</option>
                      <option value="GAUTENG">Gauteng</option>
                      <option value="MPUMALANGA">Mpumalanga</option>
                      <option value="LIMPOPO">Limpopo</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="country">
                      <span className="label-icon">🌍</span>
                      Country
                    </label>
                    <input
                      type="text"
                      id="country"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      className="form-input"
                      placeholder="South Africa"
                      readOnly
                    />
                  </div>
                </div>
              </div>
              
              {/* Contact Person Information Section */}
              <div className="form-section">
                <div className="section-header">
                  <div className="section-icon">👤</div>
                  <h3>Contact Person Information</h3>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="firstName">
                      <span className="label-icon">👤</span>
                      First Name *
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter first name"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="lastName">
                      <span className="label-icon">👥</span>
                      Last Name *
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter last name"
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">
                      <span className="label-icon">📧</span>
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter email address"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="cellPhoneNumber">
                      <span className="label-icon">📱</span>
                      Cell Phone Number *
                    </label>
                    <input
                      type="tel"
                      id="cellPhoneNumber"
                      name="cellPhoneNumber"
                      value={formData.cellPhoneNumber}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter cell phone number"
                    />
                  </div>
                </div>
              </div>
              
              {/* Submit Button */}
              <div className="form-actions">
                <button 
                  type="submit" 
                  className="submit-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="loading-spinner"></div>
                      Creating Your Store Account...
                    </>
                  ) : (
                    <>
                      <span className="btn-icon">🚀</span>
                      Create Store Account
                    </>
                  )}
                </button>
              </div>
            </form>
            
            <div className="registration-footer">
              <p>Already have an account? <Link to="/login" className="login-link">Sign in here</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
