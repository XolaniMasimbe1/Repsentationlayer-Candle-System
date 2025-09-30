import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ProductApi, OrderApi, RetailStoreApi, ManufactureApi } from '../services';
import { Package, ShoppingCart, Users, DollarSign, Plus, Edit3, Trash2, Eye, Search, Filter, LogOut } from 'lucide-react';
import Header from '../components/Header';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddManufacturer, setShowAddManufacturer] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingManufacturer, setEditingManufacturer] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    stockQuantity: '',
    scent: '',
    color: '',
    size: '',
    manufacturerId: '',
    image: null
  });
  const [manufacturerForm, setManufacturerForm] = useState({
    manufacturerName: ''
  });
  const { isAuthenticated, user, logout } = useAuth();

  useEffect(() => {
    // Check if user is authenticated and is an admin
    if (!isAuthenticated || !user) {
      console.log('No user found, redirecting to login');
      navigate('/login');
      return;
    }
    
    // Check if user has admin properties (adminId indicates admin user)
    if (!user.adminId) {
      console.log('User is not an admin, redirecting to home');
      navigate('/');
      return;
    }
    
    loadDashboardData();
  }, [isAuthenticated, user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Load dashboard statistics
      const [productsData, ordersData, customersData, manufacturersData] = await Promise.all([
        ProductApi.getAll(),
        OrderApi.getAll(),
        RetailStoreApi.getAll(),
        ManufactureApi.getAll()
      ]);

      const totalRevenue = ordersData.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

      setProducts(productsData);
      setOrders(ordersData);
      setCustomers(customersData);
      setManufacturers(manufacturersData);
      setStats({
        totalProducts: productsData.length,
        totalOrders: ordersData.length,
        totalCustomers: customersData.length,
        totalRevenue
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      // Find the selected manufacturer
      const manufacturer = manufacturers.find(m => m.manufacturerNumber === parseInt(productForm.manufacturerId));
      if (!manufacturer) {
        alert('Please select a valid manufacturer');
        return;
      }

      // Create product data with manufacturer relationship
      const productData = {
        name: productForm.name,
        price: parseFloat(productForm.price),
        stockQuantity: parseInt(productForm.stockQuantity),
        scent: productForm.scent,
        color: productForm.color,
        size: productForm.size,
        manufacturer: manufacturer
      };

      const newProduct = await ProductApi.create(productData);
      
      // If image selected, upload it
      if (productForm.image) {
        try {
          await ProductApi.uploadImage(newProduct.productNumber, productForm.image);
        } catch (uploadError) {
          console.warn('Image upload failed:', uploadError);
        }
      }

      setProducts([...products, newProduct]);
      setShowAddProduct(false);
      setProductForm({
        name: '',
        price: '',
        stockQuantity: '',
        scent: '',
        color: '',
        size: '',
        manufacturerId: '',
        image: null
      });
      alert('Product added successfully!');
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product');
    }
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    try {
      // Find the selected manufacturer
      const manufacturer = manufacturers.find(m => m.manufacturerNumber === parseInt(productForm.manufacturerId));
      if (!manufacturer) {
        alert('Please select a valid manufacturer');
        return;
      }

      // Create updated product data with manufacturer relationship
      const updatedProductData = {
        ...editingProduct,
        name: productForm.name,
        price: parseFloat(productForm.price),
        stockQuantity: parseInt(productForm.stockQuantity),
        scent: productForm.scent,
        color: productForm.color,
        size: productForm.size,
        manufacturer: manufacturer
      };

      const updatedProduct = await ProductApi.update(editingProduct.productNumber, updatedProductData);
      
      // If new image selected, upload it
      if (productForm.image) {
        try {
          await ProductApi.uploadImage(updatedProduct.productNumber, productForm.image);
        } catch (uploadError) {
          console.warn('Image upload failed:', uploadError);
        }
      }

      setProducts(products.map(p => p.productNumber === editingProduct.productNumber ? updatedProduct : p));
      setEditingProduct(null);
      setProductForm({
        name: '',
        price: '',
        stockQuantity: '',
        scent: '',
        color: '',
        size: '',
        manufacturerId: '',
        image: null
      });
      alert('Product updated successfully!');
    } catch (error) {
      console.error('Error updating product:', error);
      alert('Failed to update product');
    }
  };

  const handleDeleteProduct = async (productNumber) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await ProductApi.delete(productNumber);
        setProducts(products.filter(p => p.productNumber !== productNumber));
        alert('Product deleted successfully!');
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product');
      }
    }
  };

  const startEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      price: product.price.toString(),
      stockQuantity: product.stockQuantity.toString(),
      scent: product.scent,
      color: product.color,
      size: product.size,
      manufacturerId: product.manufacturer?.manufacturerNumber?.toString() || '',
      image: null
    });
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.scent.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredOrders = orders.filter(order =>
    order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.orderStatus.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCustomers = customers.filter(customer =>
    customer.storeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.storeEmail.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredManufacturers = manufacturers.filter(manufacturer =>
    manufacturer.manufacturerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProductForm({ ...productForm, image: file });
    }
  };

  // Manufacturer Management Functions
  const handleAddManufacturer = async (e) => {
    e.preventDefault();
    try {
      const newManufacturer = await ManufactureApi.create(manufacturerForm);
      setManufacturers([...manufacturers, newManufacturer]);
      setShowAddManufacturer(false);
      setManufacturerForm({ manufacturerName: '' });
      alert('Manufacturer added successfully!');
    } catch (error) {
      console.error('Error adding manufacturer:', error);
      alert('Failed to add manufacturer');
    }
  };

  const handleEditManufacturer = async (e) => {
    e.preventDefault();
    try {
      const updatedManufacturer = {
        ...editingManufacturer,
        ...manufacturerForm
      };
      const result = await ManufactureApi.update(updatedManufacturer);
      setManufacturers(manufacturers.map(m => m.manufacturerNumber === editingManufacturer.manufacturerNumber ? result : m));
      setEditingManufacturer(null);
      setShowAddManufacturer(false);
      setManufacturerForm({ manufacturerName: '' });
      alert('Manufacturer updated successfully!');
    } catch (error) {
      console.error('Error updating manufacturer:', error);
      alert('Failed to update manufacturer');
    }
  };

  const handleDeleteManufacturer = async (manufacturerNumber) => {
    if (window.confirm('Are you sure you want to delete this manufacturer?')) {
      try {
        await ManufactureApi.delete(manufacturerNumber);
        setManufacturers(manufacturers.filter(m => m.manufacturerNumber !== manufacturerNumber));
        alert('Manufacturer deleted successfully!');
      } catch (error) {
        console.error('Error deleting manufacturer:', error);
        alert('Failed to delete manufacturer');
      }
    }
  };

  const startEditManufacturer = (manufacturer) => {
    setEditingManufacturer(manufacturer);
    setManufacturerForm({
      manufacturerName: manufacturer.manufacturerName
    });
    setShowAddManufacturer(true);
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/login');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="App">
        <Header />
        <div className="container">
          <div className="auth-required">
            <h2>Sign In Required</h2>
            <p>Please sign in to access the admin dashboard</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Header />
      
      <div className="container">
        <div className="admin-dashboard">
          <div className="admin-header">
            <div className="admin-info">
              <h2>Admin Dashboard</h2>
              <p>Welcome back, {user?.username || 'Admin'}</p>
            </div>
            <button className="btn btn-danger" onClick={handleLogout}>
              <LogOut size={16} />
              Logout
            </button>
          </div>
          
          <div className="dashboard-tabs">
            <button 
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`tab-btn ${activeTab === 'manufacturers' ? 'active' : ''}`}
              onClick={() => setActiveTab('manufacturers')}
            >
              Manufacturers
            </button>
            <button 
              className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              Products
            </button>
            <button 
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              Orders
            </button>
            <button 
              className={`tab-btn ${activeTab === 'customers' ? 'active' : ''}`}
              onClick={() => setActiveTab('customers')}
            >
              Customers
            </button>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p className="loading-text">Loading dashboard...</p>
            </div>
          ) : (
            <div className="dashboard-content">
              {activeTab === 'overview' && (
                <div className="overview-section">
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-icon">
                        <Package size={24} color="#F59E0B" />
                      </div>
                      <div className="stat-content">
                        <h3>Total Products</h3>
                        <p className="stat-number">{stats.totalProducts}</p>
                      </div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon">
                        <ShoppingCart size={24} color="#10B981" />
                      </div>
                      <div className="stat-content">
                        <h3>Total Orders</h3>
                        <p className="stat-number">{stats.totalOrders}</p>
                      </div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon">
                        <Users size={24} color="#3B82F6" />
                      </div>
                      <div className="stat-content">
                        <h3>Total Customers</h3>
                        <p className="stat-number">{stats.totalCustomers}</p>
                      </div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon">
                        <DollarSign size={24} color="#8B5CF6" />
                      </div>
                      <div className="stat-content">
                        <h3>Total Revenue</h3>
                        <p className="stat-number">R{stats.totalRevenue.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'manufacturers' && (
                <div className="manufacturers-section">
                  <div className="section-header">
                    <h3>Manufacturer Management</h3>
                    <button 
                      className="btn btn-primary"
                      onClick={() => setShowAddManufacturer(true)}
                    >
                      <Plus size={16} />
                      Add Manufacturer
                    </button>
                  </div>
                  
                  <div className="search-container">
                    <div className="search-bar">
                      <Search size={20} color="#6B7280" />
                      <input
                        type="text"
                        placeholder="Search manufacturers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                      />
                    </div>
                  </div>

                  <div className="manufacturers-grid">
                    {filteredManufacturers.map(manufacturer => (
                      <div key={manufacturer.manufacturerNumber} className="manufacturer-card">
                        <div className="manufacturer-info">
                          <h4>{manufacturer.manufacturerName}</h4>
                          <p>ID: {manufacturer.manufacturerNumber}</p>
                        </div>
                        <div className="manufacturer-actions">
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => startEditManufacturer(manufacturer)}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button 
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteManufacturer(manufacturer.manufacturerNumber)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'products' && (
                <div className="products-section">
                  <div className="section-header">
                    <h3>Product Management</h3>
                    <button 
                      className="btn btn-primary"
                      onClick={() => setShowAddProduct(true)}
                    >
                      <Plus size={16} />
                      Add Product
                    </button>
                  </div>
                  
                  <div className="search-container">
                    <div className="search-bar">
                      <Search size={20} color="#6B7280" />
                      <input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                      />
                    </div>
                  </div>

                  <div className="products-grid">
                    {filteredProducts.map(product => (
                      <div key={product.productNumber} className="product-card">
                        <div className="product-image">
                          <img 
                            src={product.image || product.productImage || 'https://via.placeholder.com/100x100?text=No+Image'} 
                            alt={product.name}
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/100x100?text=No+Image';
                            }}
                          />
                        </div>
                        <div className="product-info">
                          <h4>{product.name}</h4>
                          <p>{product.scent} • {product.color} • {product.size}</p>
                          <p className="product-price">R{product.price}</p>
                          <p className="product-stock">Stock: {product.stockQuantity}</p>
                          <p className="product-manufacturer">Manufacturer: {product.manufacturer?.manufacturerName || 'N/A'}</p>
                        </div>
                        <div className="product-actions">
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => startEditProduct(product)}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button 
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteProduct(product.productNumber)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="orders-section">
                  <div className="section-header">
                    <h3>Order Management</h3>
                  </div>
                  
                  <div className="search-container">
                    <div className="search-bar">
                      <Search size={20} color="#6B7280" />
                      <input
                        type="text"
                        placeholder="Search orders..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                      />
                    </div>
                  </div>

                  <div className="orders-list">
                    {filteredOrders.map(order => (
                      <div key={order.orderNumber} className="order-card">
                        <div className="order-header">
                          <h4>Order #{order.orderNumber}</h4>
                          <span className={`status-badge ${order.orderStatus?.toLowerCase() || 'pending'}`}>
                            {order.orderStatus || 'Pending'}
                          </span>
                        </div>
                        <div className="order-details">
                          <p>Date: {new Date(order.orderDate || Date.now()).toLocaleDateString()}</p>
                          <p>Total: R{order.totalAmount || 0}</p>
                          <p>Items: {order.orderItems?.length || 0}</p>
                        </div>
                        <div className="order-actions">
                          <button className="btn btn-secondary btn-sm">
                            <Eye size={14} />
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'customers' && (
                <div className="customers-section">
                  <div className="section-header">
                    <h3>Customer Management</h3>
                  </div>
                  
                  <div className="search-container">
                    <div className="search-bar">
                      <Search size={20} color="#6B7280" />
                      <input
                        type="text"
                        placeholder="Search customers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                      />
                    </div>
                  </div>

                  <div className="customers-list">
                    {filteredCustomers.map(customer => (
                      <div key={customer.storeId} className="customer-card">
                        <div className="customer-info">
                          <h4>{customer.storeName}</h4>
                          <p>{customer.storeEmail}</p>
                          <p>Store #: {customer.storeNumber}</p>
                        </div>
                        <div className="customer-actions">
                          <button className="btn btn-secondary btn-sm">
                            <Eye size={14} />
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Add/Edit Product Modal */}
          {(showAddProduct || editingProduct) && (
            <div className="modal-overlay">
              <div className="modal">
                <div className="modal-header">
                  <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                  <button 
                    className="close-btn"
                    onClick={() => {
                      setShowAddProduct(false);
                      setEditingProduct(null);
                      setProductForm({
                        name: '',
                        price: '',
                        stockQuantity: '',
                        scent: '',
                        color: '',
                        size: '',
                        manufacturerId: ''
                      });
                    }}
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={editingProduct ? handleEditProduct : handleAddProduct}>
                  <div className="form-group">
                    <label>Product Name</label>
                    <input
                      type="text"
                      value={productForm.name}
                      onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Price</label>
                      <input
                        type="number"
                        step="0.01"
                        value={productForm.price}
                        onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Stock Quantity</label>
                      <input
                        type="number"
                        value={productForm.stockQuantity}
                        onChange={(e) => setProductForm({...productForm, stockQuantity: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Scent</label>
                      <input
                        type="text"
                        value={productForm.scent}
                        onChange={(e) => setProductForm({...productForm, scent: e.target.value})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Color</label>
                      <input
                        type="text"
                        value={productForm.color}
                        onChange={(e) => setProductForm({...productForm, color: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Size</label>
                      <input
                        type="text"
                        value={productForm.size}
                        onChange={(e) => setProductForm({...productForm, size: e.target.value})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Manufacturer *</label>
                      <select
                        value={productForm.manufacturerId}
                        onChange={(e) => setProductForm({...productForm, manufacturerId: e.target.value})}
                        required
                      >
                        <option value="">Select Manufacturer</option>
                        {manufacturers.map(manufacturer => (
                          <option key={manufacturer.manufacturerNumber} value={manufacturer.manufacturerNumber}>
                            {manufacturer.manufacturerName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Product Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="form-input"
                    />
                    {productForm.image && (
                      <p className="file-info">Selected: {productForm.image.name}</p>
                    )}
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => {
                      setShowAddProduct(false);
                      setEditingProduct(null);
                    }}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {editingProduct ? 'Update Product' : 'Add Product'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Add/Edit Manufacturer Modal */}
          {showAddManufacturer && (
            <div className="modal-overlay">
              <div className="modal">
                <div className="modal-header">
                  <h3>{editingManufacturer ? 'Edit Manufacturer' : 'Add New Manufacturer'}</h3>
                  <button 
                    className="close-btn"
                    onClick={() => {
                      setShowAddManufacturer(false);
                      setEditingManufacturer(null);
                      setManufacturerForm({ manufacturerName: '' });
                    }}
                  >
                    ×
                  </button>
                </div>
                <form onSubmit={editingManufacturer ? handleEditManufacturer : handleAddManufacturer}>
                  <div className="form-group">
                    <label>Manufacturer Name *</label>
                    <input
                      type="text"
                      value={manufacturerForm.manufacturerName}
                      onChange={(e) => setManufacturerForm({...manufacturerForm, manufacturerName: e.target.value})}
                      required
                      placeholder="Enter manufacturer name"
                    />
                  </div>
                  <div className="modal-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => {
                      setShowAddManufacturer(false);
                      setEditingManufacturer(null);
                      setManufacturerForm({ manufacturerName: '' });
                    }}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {editingManufacturer ? 'Update Manufacturer' : 'Add Manufacturer'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
