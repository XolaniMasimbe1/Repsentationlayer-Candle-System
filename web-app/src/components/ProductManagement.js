import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Package, 
  Search,
  Filter,
  X,
  Save,
  DollarSign,
  Hash,
  Palette,
  Zap,
  Ruler
} from 'lucide-react';
import { ProductApi, ManufactureApi } from '../services';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    stockQuantity: '',
    scent: '',
    color: '',
    size: '',
    manufacturerId: '',
    imageFile: null
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Try to load products and manufacturers separately
      let productsData = [];
      let manufacturersData = [];
      
      try {
        productsData = await ProductApi.getAll();
        console.log('Products loaded successfully:', productsData.length);
      } catch (error) {
        console.error('Failed to load products:', error);
        alert('Failed to load products. Please check if the backend server is running.');
      }
      
      try {
        manufacturersData = await ManufactureApi.getAll();
        console.log('Manufacturers loaded successfully:', manufacturersData.length);
      } catch (error) {
        console.error('Failed to load manufacturers:', error);
        alert('Failed to load manufacturers. Please check if the backend server is running and the /manufacture/all endpoint is accessible.');
      }
      
      setProducts(productsData);
      setManufacturers(manufacturersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async () => {
    if (!formData.name || !formData.price || !formData.stockQuantity) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const manufacturer = manufacturers.find(m => m.manufacturerNumber === parseInt(formData.manufacturerId));
      if (!manufacturer) {
        alert('Please select a valid manufacturer');
        return;
      }

      // Generate a unique product number
      const productNumber = 'PROD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
      
      const productData = {
        productNumber: productNumber,
        name: formData.name,
        price: parseFloat(formData.price),
        stockQuantity: parseInt(formData.stockQuantity),
        scent: formData.scent,
        color: formData.color,
        size: formData.size,
        manufacturer: manufacturer
      };

      const newProduct = await ProductApi.create(productData);

      // Upload image if provided, then refresh that product from API so image shows
      if (formData.imageFile) {
        try {
          await ProductApi.uploadImage(newProduct.productNumber, formData.imageFile);
        } catch (imageError) {
          console.warn('Failed to upload image:', imageError);
        }
      }

      // Fetch enriched product (with image) and update list
      try {
        const enriched = await ProductApi.getProductByNumber(newProduct.productNumber);
        setProducts(prev => [...prev, enriched]);
      } catch {
        // Fallback to reloading full list
        const refreshed = await ProductApi.getAll();
        setProducts(refreshed);
      }
      setShowAddModal(false);
      resetForm();
      alert('Product added successfully');
    } catch (error) {
      alert(`Failed to add product: ${error.message}`);
    }
  };

  const handleEditProduct = async () => {
    if (!editingProduct || !formData.name || !formData.price || !formData.stockQuantity) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const manufacturer = manufacturers.find(m => m.manufacturerNumber === parseInt(formData.manufacturerId));
      if (!manufacturer) {
        alert('Please select a valid manufacturer');
        return;
      }

      const updatedProduct = {
        ...editingProduct,
        name: formData.name,
        price: parseFloat(formData.price),
        stockQuantity: parseInt(formData.stockQuantity),
        scent: formData.scent,
        color: formData.color,
        size: formData.size,
        manufacturer: manufacturer
      };

      const result = await ProductApi.update(updatedProduct);

      // Upload new image if provided
      if (formData.imageFile) {
        try {
          await ProductApi.uploadImage(result.productNumber, formData.imageFile);
        } catch (imageError) {
          console.warn('Failed to upload image:', imageError);
        }
      }

      // Fetch enriched product and update list so image reflects
      try {
        const enriched = await ProductApi.getProductByNumber(result.productNumber);
        setProducts(prev => prev.map(p => p.productNumber === editingProduct.productNumber ? enriched : p));
      } catch {
        const refreshed = await ProductApi.getAll();
        setProducts(refreshed);
      }
      setEditingProduct(null);
      setShowAddModal(false);
      resetForm();
      alert('Product updated successfully');
    } catch (error) {
      alert(`Failed to update product: ${error.message}`);
    }
  };

  const handleDeleteProduct = async (productNumber) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await ProductApi.delete(productNumber);
        setProducts(prev => prev.filter(p => p.productNumber !== productNumber));
        alert('Product deleted successfully');
      } catch (error) {
        alert(`Failed to delete product: ${error.message}`);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      stockQuantity: '',
      scent: '',
      color: '',
      size: '',
      manufacturerId: '',
      imageFile: null
    });
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      price: product.price?.toString() || '',
      stockQuantity: product.stockQuantity?.toString() || '',
      scent: product.scent || '',
      color: product.color || '',
      size: product.size || '',
      manufacturerId: product.manufacturer?.manufacturerNumber?.toString() || '',
      imageFile: null
    });
    setShowAddModal(true);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingProduct(null);
    resetForm();
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.scent?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.color?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderProductCard = (product) => (
    <div key={product.productNumber} className="product-card">
      <div className="product-header">
        <div className="product-info">
          <h3 className="product-name">{product.name}</h3>
          <p className="product-variant">
            {product.scent} • {product.color} • {product.size}
          </p>
        </div>
        <div className="product-actions">
          <button
            className="action-button"
            onClick={() => openEditModal(product)}
          >
            <Edit3 size={16} color="#3B82F6" />
          </button>
          <button
            className="action-button"
            onClick={() => handleDeleteProduct(product.productNumber)}
          >
            <Trash2 size={16} color="#EF4444" />
          </button>
        </div>
      </div>

      <div className="product-details">
        <div className="detail-row">
          <DollarSign size={16} color="#F59E0B" />
          <span className="detail-label">Price:</span>
          <span className="detail-value">R{product.price}</span>
        </div>
        
        <div className="detail-row">
          <Hash size={16} color="#6B7280" />
          <span className="detail-label">Stock:</span>
          <span className={`detail-value ${
            product.stockQuantity > 10 ? 'text-green-600' : 
            product.stockQuantity > 0 ? 'text-yellow-600' : 'text-red-600'
          }`}>
            {product.stockQuantity} units
          </span>
        </div>

        <div className="detail-row">
          <Package size={16} color="#6B7280" />
          <span className="detail-label">Manufacturer:</span>
          <span className="detail-value">{product.manufacturer?.manufacturerName || 'N/A'}</span>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading products...</p>
      </div>
    );
  }

  return (
    <div className="product-management">
      {/* Header */}
      <div className="management-header">
        <h2 className="management-title">Product Management</h2>
        <button
          className="add-button"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={20} color="#FFFFFF" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="search-container">
        <div className="search-bar">
          <Search size={20} color="#6B7280" />
          <input
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="filter-button">
          <Filter size={20} color="#F59E0B" />
        </button>
      </div>

      <div className="products-container grid">
  {filteredProducts.length > 0 ? (
    filteredProducts.map(renderProductCard)
  ) : (
    <div className="no-products-container">
      <Package size={64} color="#D1D5DB" />
      <h3 className="no-products-title">No products found</h3>
      <p className="no-products-subtitle">
        {searchQuery ? 'Try adjusting your search' : 'Add your first product to get started'}
      </p>
    </div>
  )}
</div>


      {/* Add/Edit Product Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={closeModal} className="close-button">
                <X size={24} color="#6B7280" />
              </button>
            </div>

            <div className="modal-content">
              {/* Product Name */}
              <div className="input-group">
                <label className="input-label">Product Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Enter product name"
                />
              </div>

              {/* Price and Stock */}
              <div className="form-row">
                <div className="input-group half-width">
                  <label className="input-label">Price (R) *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    placeholder="0.00"
                  />
                </div>
                <div className="input-group half-width">
                  <label className="input-label">Stock Quantity *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({...formData, stockQuantity: e.target.value})}
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Scent and Color */}
              <div className="form-row">
                <div className="input-group half-width">
                  <label className="input-label">Scent</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.scent}
                    onChange={(e) => setFormData({...formData, scent: e.target.value})}
                    placeholder="e.g., Vanilla"
                  />
                </div>
                <div className="input-group half-width">
                  <label className="input-label">Color</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.color}
                    onChange={(e) => setFormData({...formData, color: e.target.value})}
                    placeholder="e.g., White"
                  />
                </div>
              </div>

              {/* Size and Manufacturer */}
              <div className="form-row">
                <div className="input-group half-width">
                  <label className="input-label">Size</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.size}
                    onChange={(e) => setFormData({...formData, size: e.target.value})}
                    placeholder="e.g., Medium"
                  />
                </div>
                <div className="input-group half-width">
                  <label className="input-label">Manufacturer</label>
                  <select
                    className="form-input"
                    value={formData.manufacturerId}
                    onChange={(e) => setFormData({...formData, manufacturerId: e.target.value})}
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

              {/* Image Upload */}
              <div className="form-row">
                <div className="input-group">
                  <label className="input-label">Product Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-input"
                    onChange={(e) => {
                      const file = e.target.files && e.target.files[0];
                      if (!file) return;
                      const maxBytes = 10 * 1024 * 1024; // 10MB
                      if (file.size > maxBytes) {
                        alert('Please select an image of 10MB or less.');
                        e.target.value = '';
                        return;
                      }
                      setFormData({ ...formData, imageFile: file });
                    }}
                  />
                  {formData.imageFile && (
                    <div className="info-text">
                      Selected: {formData.imageFile.name}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="modal-footer">
              <button
                className="save-button"
                onClick={editingProduct ? handleEditProduct : handleAddProduct}
              >
                <Save size={20} color="#FFFFFF" />
                <span>{editingProduct ? 'Update Product' : 'Add Product'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;
