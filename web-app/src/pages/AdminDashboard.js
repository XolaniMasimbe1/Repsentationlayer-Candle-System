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
import '../App.css'; // Use your App.css for styles

const AdminDashboard = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState('dashboard');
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
  const [statsLoaded, setStatsLoaded] = useState(false);
  const [ordersList, setOrdersList] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'ADMIN') {
      navigate('/admin');
    } else {
      loadDashboardStats();
    }
  }, [isAuthenticated, user, navigate]);

  // Refresh stats when returning to dashboard
  useEffect(() => {
    if (currentView === 'dashboard') loadDashboardStats();
    if (currentView === 'orders') loadAllOrders();
  }, [currentView]);

  const loadDashboardStats = async () => {
    if (statsLoaded) return;

    try {
      setStatsLoaded(true);
      const [products, manufacturers, retailStores, admins, orders] = await Promise.allSettled([
        ProductApi.getAll().catch(() => []),
        ManufactureApi.getAll().catch(() => []),
        RetailStoreApi.getAll().catch(() => []),
        AdminApi.getAll().catch(() => []),
        OrderApi.getAll().catch(() => [])
      ]);

      const productsData = products.status === 'fulfilled' ? products.value : [];
      const manufacturersData = manufacturers.status === 'fulfilled' ? manufacturers.value : [];
      const retailStoresData = retailStores.status === 'fulfilled' ? retailStores.value : [];
      const adminsData = admins.status === 'fulfilled' ? admins.value : [];
      const ordersData = orders.status === 'fulfilled' ? orders.value : [];

      const ordersByUser = {};
      ordersData.forEach(order => {
        const storeId = order.retailStore?.storeId || order.storeId;
        if (storeId) {
          if (!ordersByUser[storeId]) {
            ordersByUser[storeId] = {
              storeId,
              storeName: order.retailStore?.storeName || order.storeName || 'Unknown Store',
              orderCount: 0,
              totalAmount: 0
            };
          }
          ordersByUser[storeId].orderCount++;
          ordersByUser[storeId].totalAmount += order.totalOrderValue || order.invoiceAmount || order.totalAmount || 0;
        }
      });

      const ordersByUserArray = Object.values(ordersByUser).sort((a, b) => b.orderCount - a.orderCount);
      const totalRevenue = ordersData.reduce((sum, order) => sum + (order.totalOrderValue || order.invoiceAmount || order.totalAmount || 0), 0);

      setStats({
        totalUsers: retailStoresData.length + adminsData.length,
        totalRetailStores: retailStoresData.length,
        totalAdmins: adminsData.length,
        totalProducts: productsData.length,
        totalManufacturers: manufacturersData.length,
        totalOrders: ordersData.length,
        totalRevenue,
        ordersByUser: ordersByUserArray
      });
    } catch (error) {
      setStats({
        totalUsers: 0,
        totalRetailStores: 0,
        totalAdmins: 0,
        totalProducts: 0,
        totalManufacturers: 0,
        totalOrders: 0,
        totalRevenue: 0,
        ordersByUser: []
      });
    }
  };

  // Load all orders for the Orders view
  const loadAllOrders = async () => {
    try {
      setOrdersLoading(true);
      const orders = await OrderApi.getAll();
      setOrdersList(orders);
    } catch (e) {
      setOrdersList([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Update order status from the Orders view
  const setOrderStatus = async (orderNumber, status) => {
    try {
      setUpdatingOrderId(orderNumber);
      await OrderApi.updateOrderStatus(orderNumber, status);
      await loadAllOrders();
    } catch (e) {
      alert('Failed to update order: ' + (e?.message || 'unknown error'));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!isAuthenticated || user?.role !== 'ADMIN') return null;

  const renderDashboard = () => (
    <div className="main-content">
      {/* Your existing stat cards and orders by user */}
      {/* Keep all current JSX intact */}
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

      <div className="admin-section">
        <h2>System Management</h2>
        <div className="admin-buttons">
          <button className="admin-btn" onClick={() => setCurrentView('products')}>
            <Package size={20} /> Manage Products
          </button>
          <button className="admin-btn" onClick={() => setCurrentView('manufacturers')}>
            <Factory size={20} /> Manage Manufacturers
          </button>
          <button className="admin-btn" onClick={() => setCurrentView('retail-stores')}>
            <Users size={20} /> Manage Retail Stores
          </button>
          <button className="admin-btn" onClick={() => setCurrentView('admins')}>
            <Shield size={20} /> Manage Admins
          </button>
          <button className="admin-btn" onClick={() => setCurrentView('orders')}>
            <ShoppingCart size={20} /> View Orders
          </button>
        </div>
      </div>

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
          <Shield size={14} /> Admin Panel - Secure Access Only
        </p>
      </div>
    </div>
  );
  <div className="sidebar">
  <h2>System Management</h2>
  <div className="admin-buttons">
    <button
      className={`admin-btn ${currentView === 'dashboard' ? 'active' : ''}`}
      onClick={() => setCurrentView('dashboard')}
    >
      Dashboard
    </button>
    <button
      className={`admin-btn ${currentView === 'products' ? 'active' : ''}`}
      onClick={() => setCurrentView('products')}
    >
      Products
    </button>
    <button
      className={`admin-btn ${currentView === 'manufacturers' ? 'active' : ''}`}
      onClick={() => setCurrentView('manufacturers')}
    >
      Manufacturers
    </button>
    <button
      className={`admin-btn ${currentView === 'retail-stores' ? 'active' : ''}`}
      onClick={() => setCurrentView('retail-stores')}
    >
      Retail Stores
    </button>
    <button
      className={`admin-btn ${currentView === 'admins' ? 'active' : ''}`}
      onClick={() => setCurrentView('admins')}
    >
      Admins
    </button>
    <button
      className={`admin-btn ${currentView === 'orders' ? 'active' : ''}`}
      onClick={() => setCurrentView('orders')}
    >
      Orders
    </button>
  </div>
</div>


const renderOrdersView = () => (
  <div className="main-content">
    <div className="orders-header">
      <h2>All Orders</h2>
      <p>View and manage all orders in the system</p>
    </div>

    <div className="orders-table-container">
      {ordersLoading ? (
        <div className="loading-container"><div className="loading-spinner" /><p className="loading-text">Loading orders...</p></div>
      ) : ordersList.length > 0 ? (
        <div className="orders-table">
          <div className="table-header">
            <div>Order #</div>
            <div>Store Name</div>
            <div>Date</div>
            <div>Status</div>
            <div>Total Amount</div>
            <div>Actions</div>
          </div>
          {ordersList.map((order) => (
            <div key={order.orderNumber} className="table-row">
              <div className="order-number">{order.orderNumber}</div>
              <div className="store-name">{order.retailStore?.storeName || 'Unknown Store'}</div>
              <div className="order-date">{order.orderDate || '-'}</div>
              <div className="order-status">
                <span className="status-badge">{order.orderStatus}</span>
              </div>
              <div className="order-amount">R{(order.invoiceAmount || order.invoice?.totalAmount || 0).toFixed(2)}</div>
              <div className="order-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {/* <button className="btn btn-primary" disabled={updatingOrderId===order.orderNumber || order.orderStatus==='CONFIRMED' || order.orderStatus==='CANCELLED'} onClick={() => setOrderStatus(order.orderNumber, 'CONFIRMED')}>Confirm</button> */} 
                <button className="btn" disabled={updatingOrderId===order.orderNumber || order.orderStatus==='CANCELLED'} onClick={() => setOrderStatus(order.orderNumber, 'PROCESSING')}>Processing</button>
                <button className="btn" disabled={updatingOrderId===order.orderNumber || order.orderStatus==='CANCELLED'} onClick={() => setOrderStatus(order.orderNumber, 'SHIPPED')}>Shipped</button>
                <button className="btn" disabled={updatingOrderId===order.orderNumber || order.orderStatus==='CANCELLED'} onClick={() => setOrderStatus(order.orderNumber, 'DELIVERED')}>Delivered</button>
                <button className="btn btn-danger" disabled={updatingOrderId===order.orderNumber || order.orderStatus==='CANCELLED'} onClick={() => setOrderStatus(order.orderNumber, 'CANCELLED')}>{updatingOrderId===order.orderNumber ? 'Updating...' : 'Cancel'}</button>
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
);


  const renderCurrentView = () => {
    switch (currentView) {
      case 'products': return <ProductManagement />;
      case 'manufacturers': return <ManufactureManagement />;
      case 'retail-stores': return <RetailStoreManagement />;
      case 'admins': return <AdminManagement />;
      case 'orders': return renderOrdersView();
      default: return renderDashboard();
    }
  };

  return (
    <div className="App">
      <Header />
      <div className="dashboard-container">
        <div className="sidebar">
          <h2>System Management</h2>
          <div className="admin-buttons">
            <button className="admin-btn" onClick={() => setCurrentView('dashboard')}>Dashboard</button>
            <button className="admin-btn" onClick={() => setCurrentView('products')}>Products</button>
            <button className="admin-btn" onClick={() => setCurrentView('manufacturers')}>Manufacturers</button>
            <button className="admin-btn" onClick={() => setCurrentView('retail-stores')}>Retail Stores</button>
            <button className="admin-btn" onClick={() => setCurrentView('admins')}>Admins</button>
            <button className="admin-btn" onClick={() => setCurrentView('orders')}>Orders</button>
          </div>
        </div>
        {renderCurrentView()}
      </div>
    </div>
  );
};

export default AdminDashboard;
