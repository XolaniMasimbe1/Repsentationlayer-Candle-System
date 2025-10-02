import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RetailStoreApi, AdminApi } from '../services';
import Header from '../components/Header';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [userType, setUserType] = useState('store'); // 'store' or 'admin'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get the page the user was trying to access before login
  const from = location.state?.from?.pathname || '/';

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
      let response;
      
      if (userType === 'admin') {
        // Admin login
        const loginData = {
          username: formData.username,
          passwordHash: formData.password
        };
        response = await AdminApi.login(loginData);
      } else {
        // Store login
        const loginData = {
          storeEmail: formData.username,
          passwordHash: formData.password
        };
        response = await RetailStoreApi.login(loginData);
      }
      
      if (response) {
        login(response);
        // Redirect based on user type
        if (userType === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          navigate(from, { replace: true });
        }
      } else {
        setError('Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Login failed. Please check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <Header />
      
      <div className="container">
        <div className="auth-container">
          <div className="auth-card">
            <h2>Sign In</h2>
            <p>Welcome back to Ezelina Candle</p>
            
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label>Login As</label>
                <div className="user-type-selector">
                  <button
                    type="button"
                    className={`user-type-btn ${userType === 'store' ? 'active' : ''}`}
                    onClick={() => setUserType('store')}
                  >
                    Store Owner
                  </button>
                  <button
                    type="button"
                    className={`user-type-btn ${userType === 'admin' ? 'active' : ''}`}
                    onClick={() => setUserType('admin')}
                  >
                    Admin
                  </button>
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="username">
                  {userType === 'admin' ? 'Username' : 'Store Email'}
                </label>
                <input
                  type={userType === 'admin' ? 'text' : 'email'}
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder={userType === 'admin' ? 'Enter your username' : 'Enter your store email'}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="form-input"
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
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
            
            <p className="auth-footer">
              Don't have an account? <Link to="/register">Sign up</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
