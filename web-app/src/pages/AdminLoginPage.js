import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Shield, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AdminApi } from '../services';
import Header from '../components/Header';

const AdminLoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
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

    try {
      // Send the correct field names that the backend expects
      const loginData = {
        email: formData.email,
        passwordHash: formData.password
      };
      
      const response = await AdminApi.login(loginData);
      
      if (response) {
        console.log('Admin login successful:', response);
        // Store admin data in context with proper admin identification
        const adminData = {
          ...response,
          userType: 'admin',
          adminId: response.adminId || response.id // Ensure adminId is set
        };
        await login(adminData, 'admin');
        console.log('Navigating to admin dashboard...');
        navigate('/admin-dashboard');
      }
    } catch (error) {
      setError('Invalid admin credentials. Access denied.');
      console.error('Admin login error:', error);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="App">
      <Header />
      <div className="container">
        <div className="auth-container">
          <div className="auth-card admin-login-card">
            <div className="auth-header">
              <div className="admin-icon">
                <Shield size={32} color="#EF4444" />
              </div>
              <h2>Admin Access</h2>
              <p className="admin-warning">
                <Lock size={16} />
                Restricted Area - Authorized Personnel Only
              </p>
            </div>

            {error && (
              <div className="alert alert-error">
                <span className="alert-icon">⚠️</span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="email">Admin Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Enter admin email"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="password">Admin Password</label>
                <div className="password-input-container">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="form-input"
                    placeholder="Enter admin password"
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
              
              <button 
                type="submit" 
                className="btn btn-primary auth-btn admin-login-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="loading-spinner"></div>
                    Authenticating...
                  </>
                ) : (
                  <>
                    <Shield size={20} />
                    Access Admin Panel
                  </>
                )}
              </button>
            </form>

            <div className="admin-footer">
              <p className="security-notice">
                <Lock size={14} />
                This is a secure admin area. All access attempts are logged.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
