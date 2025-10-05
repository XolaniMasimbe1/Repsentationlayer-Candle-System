import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Users, Package, ShoppingCart, LogOut, BarChart3, Settings } from 'lucide-react';
import Header from '../components/Header';

const AdminDashboard = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0
  });

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.userType !== 'admin') {
      navigate('/');
    }
  }, [isAuthenticated, user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!isAuthenticated || user?.userType !== 'admin') {
    return null; // Don't render if not admin
  }

  return (
    <div className="App">
      <Header />
      <div className="container">
        <div className="admin-dashboard">
          <div className="admin-header">
            <div className="admin-welcome">
              <Shield size={32} color="#EF4444" />
              <div>
                <h1>Admin Dashboard</h1>
                <p>Welcome back, {user?.username || 'Admin'}</p>
              </div>
            </div>
            <button 
              className="btn btn-secondary"
              onClick={handleLogout}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>

          <div className="admin-stats">
            <div className="stat-card">
              <Users size={24} color="#3B82F6" />
              <div>
                <h3>{stats.totalUsers}</h3>
                <p>Total Users</p>
              </div>
            </div>
            <div className="stat-card">
              <Package size={24} color="#10B981" />
              <div>
                <h3>{stats.totalProducts}</h3>
                <p>Total Products</p>
              </div>
            </div>
            <div className="stat-card">
              <ShoppingCart size={24} color="#F59E0B" />
              <div>
                <h3>{stats.totalOrders}</h3>
                <p>Total Orders</p>
              </div>
            </div>
            <div className="stat-card">
              <BarChart3 size={24} color="#8B5CF6" />
              <div>
                <h3>R{stats.totalRevenue}</h3>
                <p>Total Revenue</p>
              </div>
            </div>
          </div>

          <div className="admin-actions">
            <div className="admin-section">
              <h2>System Management</h2>
              <div className="admin-buttons">
                <button className="admin-btn">
                  <Users size={20} />
                  Manage Users
                </button>
                <button className="admin-btn">
                  <Package size={20} />
                  Manage Products
                </button>
                <button className="admin-btn">
                  <ShoppingCart size={20} />
                  View Orders
                </button>
                <button className="admin-btn">
                  <Settings size={20} />
                  System Settings
                </button>
              </div>
            </div>
          </div>

          <div className="admin-footer">
            <p className="security-notice">
              <Shield size={14} />
              Admin Panel - Secure Access Only
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;