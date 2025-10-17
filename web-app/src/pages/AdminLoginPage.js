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
    <div className="admin-page">
      <Header />

      <div className="admin-login-layout">
        {/* LEFT SIDE – ABOUT CANDLES */}
        <div className="branding-section">
          <h1 className="brand-title">Ezelina Candles</h1>
          <p className="brand-subtitle">Luxury Handcrafted Candles</p>
          <p className="brand-description">
            Our candles are designed to bring warmth, relaxation, and elegance
            into every room. Each scent tells a story — from calming lavender to
            energizing citrus, every candle is made with love and natural
            ingredients.
          </p>
        </div>

        {/* RIGHT SIDE – ADMIN SIGN-IN */}
        <div className="auth-section">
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

            <p className="auth-footer">
              <Link to="/" className="home-link">
                ← Back to homepage
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* FOOTER SECTION */}
      <footer className="site-footer">
        <div className="footer-content">
          <p>&copy; {new Date().getFullYear()} Ezelina Candles. All rights reserved.</p>
          <p>
            Crafted with ❤️ by <a href="https://ezelina.co.za" target="_blank" rel="noreferrer">Ezelina Team</a>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default AdminLoginPage;
