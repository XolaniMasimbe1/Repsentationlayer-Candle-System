import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Users, Package, ShoppingCart, LogOut, BarChart3, Settings, Factory, ArrowLeft } from 'lucide-react';
import Header from '../components/Header';
import ProductManagement from '../components/ProductManagement';
import ManufactureManagement from '../components/ManufactureManagement';
import RetailStoreManagement from '../components/RetailStoreManagement';
import AdminManagement from '../components/AdminManagement';
import { ProductApi, ManufactureApi, RetailStoreApi, AdminApi, OrderApi } from '../services';

const AdminDashboard = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard', 'products', 'manufacturers', 'retail-stores', 'admins'
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRetailStores: 0,
    totalAdmins: 0,
    totalProducts: 0,
    totalManufacturers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    ordersByUser: []
  });

  // Redirect if not admin
  useEffect(() => {
    console.log('AdminDashboard - User data:', user);
    console.log('AdminDashboard - Auth status:', { isAuthenticated, role: user?.role });
    
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      console.log('AdminDashboard - Redirecting: isAuthenticated:', isAuthenticated, 'role:', user?.role);
      navigate('/admin');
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
      
      // Load all data in parallel for better performance
      const [
        products,
        manufacturers,
        retailStores,
        admins,
        orders
      ] = await Promise.allSettled([
        ProductApi.getAll().catch(err => { console.warn('Failed to load products:', err); return []; }),
        ManufactureApi.getAll().catch(err => { console.warn('Failed to load manufacturers:', err); return []; }),
        RetailStoreApi.getAll().catch(err => { console.warn('Failed to load retail stores:', err); return []; }),
        AdminApi.getAll().catch(err => { console.warn('Failed to load admins:', err); return []; }),
        OrderApi.getAll().catch(err => { console.warn('Failed to load orders:', err); return []; })
      ]);

      // Extract successful results
      const productsData = products.status === 'fulfilled' ? products.value : [];
      const manufacturersData = manufacturers.status === 'fulfilled' ? manufacturers.value : [];
      const retailStoresData = retailStores.status === 'fulfilled' ? retailStores.value : [];
      const adminsData = admins.status === 'fulfilled' ? admins.value : [];
      const ordersData = orders.status === 'fulfilled' ? orders.value : [];

      console.log('Dashboard data loaded:', {
        products: productsData.length,
        manufacturers: manufacturersData.length,
        retailStores: retailStoresData.length,
        admins: adminsData.length,
        orders: ordersData.length
      });

      // Debug order data structure
      if (ordersData.length > 0) {
        console.log('Sample order data:', ordersData[0]);
        console.log('Order fields available:', Object.keys(ordersData[0]));
      }

      // Calculate orders by user
      const ordersByUser = {};
      ordersData.forEach(order => {
        const storeId = order.retailStore?.storeId || order.storeId;
        if (storeId) {
          if (!ordersByUser[storeId]) {
            ordersByUser[storeId] = {
              storeId: storeId,
              storeName: order.retailStore?.storeName || order.storeName || 'Unknown Store',
              orderCount: 0,
              totalAmount: 0
            };
          }
          ordersByUser[storeId].orderCount++;
          // Use the correct field names from OrderApi
          const orderAmount = order.totalOrderValue || order.invoiceAmount || order.totalAmount || 0;
          ordersByUser[storeId].totalAmount += orderAmount;
        }
      });

      const ordersByUserArray = Object.values(ordersByUser).sort((a, b) => b.orderCount - a.orderCount);

      // Calculate total revenue using correct field names
      const totalRevenue = ordersData.reduce((sum, order) => {
        const orderAmount = order.totalOrderValue || order.invoiceAmount || order.totalAmount || 0;
        return sum + orderAmount;
      }, 0);

      setStats({
        totalUsers: retailStoresData.length + adminsData.length,
        totalRetailStores: retailStoresData.length,
        totalAdmins: adminsData.length,
        totalProducts: productsData.length,
        totalManufacturers: manufacturersData.length,
        totalOrders: ordersData.length,
        totalRevenue: totalRevenue,
        ordersByUser: ordersByUserArray
      });

    } catch (error) {
      console.error('Error loading dashboard stats:', error);
      // Set default values if API fails
      setStats(prev => ({
        ...prev,
        totalUsers: 0,
        totalRetailStores: 0,
        totalAdmins: 0,
        totalProducts: 0,
        totalManufacturers: 0,
        totalOrders: 0,
        totalRevenue: 0,
        ordersByUser: []
      }));
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    console.log('AdminDashboard - Not rendering:', { isAuthenticated, role: user?.role });
    return null; // Don't render if not admin
  }

  console.log('AdminDashboard - Rendering dashboard for admin:', user);

  const renderDashboard = () => (
    <div className="admin-dashboard">
      <div className="admin-stats">
        <div className="stat-card">
          <Users size={24} color="#3B82F6" />
          <div>
            <h3>{stats.totalUsers}</h3>
            <p>Total Users</p>
            <small>{stats.totalRetailStores} Stores + {stats.totalAdmins} Admins</small>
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
        <div className="stat-card">
          <BarChart3 size={24} color="#EF4444" />
          <div>
            <h3>R{stats.totalRevenue.toFixed(2)}</h3>
            <p>Total Revenue</p>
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
            <button className="admin-btn" onClick={() => setCurrentView('orders')}>
              <ShoppingCart size={20} />
              View Orders
            </button>
          </div>
        </div>
      </div>

      {/* Orders by User Section */}
      <div className="admin-section">
        <h2>Orders by User</h2>
        <div className="orders-by-user">
          {stats.ordersByUser.length > 0 ? (
            <div className="user-orders-table">
              <div className="table-header">
                <div>Store Name</div>
                <div>Orders</div>
                <div>Total Amount</div>
              </div>
              {stats.ordersByUser.slice(0, 10).map((userOrder, index) => (
                <div key={userOrder.storeId} className="table-row">
                  <div className="store-name">
                    <span className="rank">#{index + 1}</span>
                    {userOrder.storeName}
                  </div>
                  <div className="order-count">
                    <span className="count-badge">{userOrder.orderCount}</span>
                  </div>
                  <div className="total-amount">
                    R{userOrder.totalAmount.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-orders">
              <ShoppingCart size={48} color="#9CA3AF" />
              <p>No orders found</p>
            </div>
          )}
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

  const renderOrdersView = () => (
    <div className="admin-orders-view">
      <div className="orders-header">
        <h2>All Orders</h2>
        <p>View and manage all orders in the system</p>
      </div>
      
      <div className="orders-table-container">
        {stats.ordersByUser.length > 0 ? (
          <div className="orders-table">
            <div className="table-header">
              <div>Order #</div>
              <div>Store Name</div>
              <div>Date</div>
              <div>Status</div>
              <div>Total Amount</div>
            </div>
            {stats.ordersByUser.map((userOrder, index) => (
              <div key={userOrder.storeId} className="table-row">
                <div className="order-number">#{index + 1}</div>
                <div className="store-name">{userOrder.storeName}</div>
                <div className="order-date">-</div>
                <div className="order-status">
                  <span className="status-badge">Active</span>
                </div>
                <div className="order-amount">R{userOrder.totalAmount.toFixed(2)}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-orders">
            <ShoppingCart size={48} color="#9CA3AF" />
            <p>No orders found</p>
          </div>
        )}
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
      case 'orders':
        return renderOrdersView();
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
                   currentView === 'orders' ? 'Order Management' :
                   'Admin Dashboard'}
                </h1>
                <p>
                  {currentView === 'dashboard' ? `Welcome back, ${user?.name || user?.username || 'Admin'}` :
                   currentView === 'products' ? 'Manage your product catalog' :
                   currentView === 'manufacturers' ? 'Manage manufacturer information' :
                   currentView === 'retail-stores' ? 'Manage retail store users' :
                   currentView === 'admins' ? 'Manage admin users' :
                   currentView === 'orders' ? 'View and manage all orders' :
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