import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { JwtAuthService } from '../services';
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
      const result = await JwtAuthService.loginAdmin(formData.email, formData.password);
      
      if (result && result.user && result.user.role === 'ADMIN') {
        login(result.user);
        navigate('/admin-dashboard', { replace: true });
      } else {
        setError('Access denied. Admin privileges required.');
      }
    } catch (error) {
      console.error('Admin login error:', error);
      setError(error.message || 'Admin login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <Header />

      <div className="login-page-container">
        {/* LEFT SIDE - Candle Info (match LoginPage) */}
        <div className="login-left">
          <div className="login-left-content">
            <h1 className="brand-title">Ezelina Candles</h1>
            <p className="brand-description">
              Discover the warm glow of Ezelina Candles — handcrafted with love.
            </p>
            <p className="brand-price">
              Starting from just <strong>R99</strong>
            </p>
          </div>
        </div>

        {/* RIGHT SIDE - Admin Login Form (match LoginPage structure) */}
        <div className="login-right">
          <div className="auth-container">
            <div className="auth-card">
              <h2>Admin Login</h2>
              <p>Administrative Access Only</p>

              {error && <div className="error-message">{error}</div>}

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
                    placeholder="Enter your admin email"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <div className="password-input-container">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="form-input"
                      placeholder="Enter your password"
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
