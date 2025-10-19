import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, ShoppingCart, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { getTotalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = !!(user?.adminId || user?.role === 'ADMIN' || user?.userType === 'admin');
  const isAdminRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/admin-dashboard');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleCartClick = () => {
    // Allow cart access without authentication (like mobile app)
    navigate('/cart');
  };

  // Completely hide header on admin routes
  if (isAdminRoute) {
    return null;
  }

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo-section">
            <img 
              src="/logo192.png" 
              alt="Ezelina Candle" 
              className="logo"
            />
            <div className="logo-text">
              <h1>Ezelina Candle</h1>
              <p>Illuminating Moments, Crafting Memories</p>
            </div>
          </Link>

          <nav className="nav">
            {isAdmin ? (
              <>
                <Link to="/admin-dashboard" className="nav-link">Admin Dashboard</Link>
                <button 
                  className="btn btn-secondary"
                  onClick={handleLogout}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <LogOut size={20} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/" className="nav-link">Home</Link>
                {isAuthenticated && <Link to="/orders" className="nav-link">Orders</Link>}
                <button 
                  className="btn btn-secondary"
                  onClick={handleCartClick}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <ShoppingCart size={20} />
                  Cart ({getTotalItems()})
                </button>
                {isAuthenticated ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Link to="/profile" className="nav-link">
                      <User size={20} />
                      {user?.storeName || user?.username}
                    </Link>
                    <button 
                      className="btn btn-secondary"
                      onClick={handleLogout}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <LogOut size={20} />
                      Logout
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <Link to="/login" className="btn btn-secondary">Sign In</Link>
                    <Link to="/register" className="btn btn-primary">Sign Up</Link>
                  </div>
                )}
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
