import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Users, Package, ShoppingCart, LogOut, BarChart3, Settings, Factory, ArrowLeft } from 'lucide-react';
import Header from '../components/Header';
import ProductManagement from '../components/ProductManagement';
import ManufactureManagement from '../components/ManufactureManagement';
import RetailStoreManagement from '../components/RetailStoreManagement';
import AdminManagement from '../components/AdminManagement';
import { ProductApi, ManufactureApi } from '../services';

const AdminDashboard = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard', 'products', 'manufacturers', 'retail-stores', 'admins'
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalManufacturers: 0,
    totalOrders: 0,
    totalRevenue: 0
  });

  // Redirect if not admin
  useEffect(() => {
    console.log('AdminDashboard - User data:', user);
    console.log('AdminDashboard - Auth status:', { isAuthenticated, adminId: user?.adminId, userType: user?.userType });
    
    if (!isAuthenticated || !user?.adminId) {
      console.log('AdminDashboard - Redirecting: isAuthenticated:', isAuthenticated, 'adminId:', user?.adminId);
      navigate('/');
    } else {
      loadDashboardStats();
    }
  }, [isAuthenticated, user, navigate]);

  // Refresh stats when returning to dashboard
  useEffect(() => {
    if (currentView === 'dashboard') {
      loadDashboardStats();
    }
  }, [currentView]);

  // Prevent multiple API calls on initial load
  const [statsLoaded, setStatsLoaded] = useState(false);

  const loadDashboardStats = async () => {
    if (statsLoaded) return; // Prevent multiple calls
    
    try {
      console.log('Loading dashboard stats...');
      setStatsLoaded(true);
      
      // Try to load products and manufacturers separately to handle individual failures
      let products = [];
      let manufacturers = [];
      
      try {
        products = await ProductApi.getAll();
        console.log('Products loaded:', products.length);
      } catch (error) {
        console.warn('Failed to load products:', error);
        products = [];
      }
      
      try {
        manufacturers = await ManufactureApi.getAll();
        console.log('Manufacturers loaded:', manufacturers.length);
      } catch (error) {
        console.warn('Failed to load manufacturers:', error);
        console.warn('This might be due to backend server not running or security configuration blocking the endpoint');
        manufacturers = [];
      }

      setStats(prev => ({
        ...prev,
        totalProducts: products.length,
        totalManufacturers: manufacturers.length
      }));
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
      // Set default values if API fails
      setStats(prev => ({
        ...prev,
        totalProducts: 0,
        totalManufacturers: 0
      }));
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!isAuthenticated || !user?.adminId) {
    return null; // Don't render if not admin
  }

  const renderDashboard = () => (
    <div className="admin-dashboard">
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
          <Factory size={24} color="#8B5CF6" />
          <div>
            <h3>{stats.totalManufacturers}</h3>
            <p>Manufacturers</p>
          </div>
        </div>
        <div className="stat-card">
          <ShoppingCart size={24} color="#F59E0B" />
          <div>
            <h3>{stats.totalOrders}</h3>
            <p>Total Orders</p>
          </div>
        </div>
      </div>

      <div className="admin-actions">
        <div className="admin-section">
          <h2>System Management</h2>
          <div className="admin-buttons">
            <button className="admin-btn" onClick={() => setCurrentView('products')}>
              <Package size={20} />
              Manage Products
            </button>
            <button className="admin-btn" onClick={() => setCurrentView('manufacturers')}>
              <Factory size={20} />
              Manage Manufacturers
            </button>
            <button className="admin-btn" onClick={() => setCurrentView('retail-stores')}>
              <Users size={20} />
              Manage Retail Stores
            </button>
            <button className="admin-btn" onClick={() => setCurrentView('admins')}>
              <Shield size={20} />
              Manage Admins
            </button>
            <button className="admin-btn">
              <ShoppingCart size={20} />
              View Orders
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
  );

  const renderCurrentView = () => {
    switch (currentView) {
      case 'products':
        return <ProductManagement />;
      case 'manufacturers':
        return <ManufactureManagement />;
      case 'retail-stores':
        return <RetailStoreManagement />;
      case 'admins':
        return <AdminManagement />;
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="App">
      <Header />
      <div className="container">
        <div className="admin-dashboard">
          <div className="admin-header">
            <div className="admin-welcome">
              <Shield size={32} color="#EF4444" />
              <div>
                <h1>
                  {currentView === 'products' ? 'Product Management' :
                   currentView === 'manufacturers' ? 'Manufacturer Management' :
                   currentView === 'retail-stores' ? 'Retail Store Management' :
                   currentView === 'admins' ? 'Admin Management' :
                   'Admin Dashboard'}
                </h1>
                <p>
                  {currentView === 'dashboard' ? `Welcome back, ${user?.username || 'Admin'}` :
                   currentView === 'products' ? 'Manage your product catalog' :
                   currentView === 'manufacturers' ? 'Manage manufacturer information' :
                   currentView === 'retail-stores' ? 'Manage retail store users' :
                   currentView === 'admins' ? 'Manage admin users' :
                   'Admin Dashboard'}
                </p>
              </div>
            </div>
            <div className="admin-header-actions">
              {currentView !== 'dashboard' && (
                <button 
                  className="btn btn-secondary back-button"
                  onClick={() => setCurrentView('dashboard')}
                >
                  <ArrowLeft size={20} />
                  Back
                </button>
              )}
              <button 
                className="btn btn-secondary"
                onClick={handleLogout}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </div>

          {renderCurrentView()}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;