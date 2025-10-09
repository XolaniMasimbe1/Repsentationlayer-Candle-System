import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, User, Send, Eye, EyeOff } from 'lucide-react';
import Header from '../components/Header';
import { ForgotPasswordService } from '../services';

const ForgotPasswordPage = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [formData, setFormData] = useState({
    email: '',
    userType: 'store', // Default to store, will be auto-detected
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError(''); // Clear error when user types
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    
    if (!formData.email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Try store first (most common case)
      let result = await ForgotPasswordService.sendOTP(formData.email, 'store');
      
      if (result.success) {
        setFormData(prev => ({ ...prev, userType: 'store' }));
        setStep(2);
        setError('');
      } else {
        // If store fails, try admin
        result = await ForgotPasswordService.sendOTP(formData.email, 'admin');
        if (result.success) {
          setFormData(prev => ({ ...prev, userType: 'admin' }));
          setStep(2);
          setError('');
        } else {
          setError('Email not found. Please check your email address or contact support.');
        }
      }
    } catch (error) {
      console.error('Send OTP error:', error);
      setError(error.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    
    if (!formData.otp.trim()) {
      setError('Please enter the OTP code');
      return;
    }

    if (formData.otp.length !== 6) {
      setError('OTP must be 6 digits');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await ForgotPasswordService.verifyOTP(
        parseInt(formData.otp), 
        formData.email, 
        formData.userType
      );
      
      if (result.success) {
        setStep(3);
        setError('');
      } else {
        setError(result.message || 'Invalid OTP code');
      }
    } catch (error) {
      console.error('Verify OTP error:', error);
      setError(error.message || 'Invalid OTP code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (!formData.newPassword.trim()) {
      setError('Please enter a new password');
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await ForgotPasswordService.changePassword(
        formData.email,
        formData.newPassword,
        formData.confirmPassword,
        formData.userType
      );
      
      if (result.success) {
        setError('');
        alert('Password reset successfully! You can now login with your new password.');
        navigate('/login');
      } else {
        setError(result.message || 'Failed to reset password');
      }
    } catch (error) {
      console.error('Reset password error:', error);
      setError(error.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="auth-card">
      <h2>Forgot Password</h2>
      <p>Enter your store email address and we'll send you a verification code</p>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSendOTP} className="auth-form">
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <div className="input-with-icon">
            <Mail size={20} className="input-icon" />
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              required
              className="form-input"
              placeholder="Enter your email address"
            />
          </div>
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary auth-btn"
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="loading-spinner"></div>
              Sending...
            </>
          ) : (
            <>
              <Send size={20} />
              Send Verification Code
            </>
          )}
        </button>
      </form>
      
      <p className="auth-footer">
        <Link to="/login" className="home-link">
          <ArrowLeft size={16} />
          Back to Login
        </Link>
      </p>
    </div>
  );

  const renderStep2 = () => (
    <div className="auth-card">
      <h2>Verify Email</h2>
      <p>We've sent a 6-digit code to <strong>{formData.email}</strong></p>
      <p className="step-info">Please check your email and enter the verification code below</p>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
      
      <form onSubmit={handleVerifyOTP} className="auth-form">
        <div className="form-group">
          <label htmlFor="otp">Verification Code</label>
          <input
            type="text"
            id="otp"
            value={formData.otp}
            onChange={(e) => handleInputChange('otp', e.target.value.replace(/\D/g, '').slice(0, 6))}
            required
            className="form-input"
            placeholder="Enter 6-digit code"
            maxLength="6"
          />
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary auth-btn"
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="loading-spinner"></div>
              Verifying...
            </>
          ) : (
            'Verify Code'
          )}
        </button>
      </form>
      
      <p className="auth-footer">
        <button 
          type="button" 
          className="link-button"
          onClick={() => setStep(1)}
        >
          <ArrowLeft size={16} />
          Back to Email
        </button>
      </p>
    </div>
  );

  const renderStep3 = () => (
    <div className="auth-card">
      <h2>Reset Password</h2>
      <p>Enter your new password for <strong>{formData.email}</strong></p>
      <p className="step-info">Your password must be at least 6 characters long</p>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
      
      <form onSubmit={handleResetPassword} className="auth-form">
        <div className="form-group">
          <label htmlFor="newPassword">New Password</label>
          <div className="password-input-container">
            <input
              type={showPassword ? 'text' : 'password'}
              id="newPassword"
              value={formData.newPassword}
              onChange={(e) => handleInputChange('newPassword', e.target.value)}
              required
              className="form-input"
              placeholder="Enter new password"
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
          <label htmlFor="confirmPassword">Confirm New Password</label>
          <div className="password-input-container">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              id="confirmPassword"
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              required
              className="form-input"
              placeholder="Confirm new password"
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
        
        <button 
          type="submit" 
          className="btn btn-primary auth-btn"
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="loading-spinner"></div>
              Resetting...
            </>
          ) : (
            'Reset Password'
          )}
        </button>
      </form>
      
      <p className="auth-footer">
        <button 
          type="button" 
          className="link-button"
          onClick={() => setStep(2)}
        >
          <ArrowLeft size={16} />
          Back to Verification
        </button>
      </p>
    </div>
  );

  return (
    <div className="App">
      <Header />
      
      <div className="container">
        <div className="auth-container">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
