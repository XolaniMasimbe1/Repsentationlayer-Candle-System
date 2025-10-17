import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { JwtAuthService } from '../services';
import Header from '../components/Header';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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
      const result = await JwtAuthService.loginStore(formData.username, formData.password);

      if (result && result.user) {
        if (result.user.role === 'RETAIL_STORE') {
          login(result.user);
          navigate(from, { replace: true });
        } else {
          setError('This is for store login only. Admin login is at /admin');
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

      <div className="login-page-container">
        {/* LEFT SIDE - Candle Info */}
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

        {/* RIGHT SIDE - Login Form */}
        <div className="login-right">
          <div className="auth-container">
            <div className="auth-card">
              <h2>Sign In</h2>
              <p>Welcome back to Ezelina Candle</p>

              {error && <div className="error-message">{error}</div>}

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                  <label htmlFor="username">Store Email</label>
                  <input
                    type="email"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    className="form-input"
                    placeholder="Enter your store email"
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
                <Link to="/forgot-password" className="forgot-password-link">
                  Forgot your password?
                </Link>
              </p>

              <p className="auth-footer">
                Don't have an account? <Link to="/register">Sign up</Link>
              </p>
            </div>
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

export default LoginPage;
