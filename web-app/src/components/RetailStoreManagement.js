import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit3, 
  Trash2, 
  Store, 
  Search,
  Filter,
  X,
  Save,
  Building,
  MapPin,
  Phone,
  Mail,
  User,
  Eye,
  EyeOff,
  Ban,
  CheckCircle,
  Shield
} from 'lucide-react';
import { RetailStoreApi } from '../services';

const RetailStoreManagement = () => {
  const [retailStores, setRetailStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStore, setEditingStore] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    storeName: '',
    storeEmail: '',
    passwordHash: '',
    address: {
      streetNumber: '',
      streetName: '',
      suburb: '',
      city: '',
      province: '',
      postalCode: '',
      country: 'South Africa'
    },
    contactPersons: [{
      firstName: '',
      lastName: '',
      emailAddress: '',
      cellPhoneNumber: ''
    }]
  });

  useEffect(() => {
    loadRetailStores();
  }, []);

  const loadRetailStores = async () => {
    try {
      setLoading(true);
      const stores = await RetailStoreApi.getAll();
      setRetailStores(stores);
    } catch (error) {
      alert('Failed to load retail stores');
      console.error('Error loading retail stores:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStore = async () => {
    if (!formData.storeName || !formData.storeEmail || !formData.passwordHash) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const newStore = await RetailStoreApi.register(formData);
      setRetailStores(prev => [...prev, newStore]);
      setShowAddModal(false);
      resetForm();
      alert('Retail store added successfully');
    } catch (error) {
      alert(`Failed to add retail store: ${error.message}`);
    }
  };

  const handleEditStore = async () => {
    if (!editingStore || !formData.storeName || !formData.storeEmail) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const updatedStore = {
        ...editingStore,
        storeName: formData.storeName,
        storeEmail: formData.storeEmail,
        address: formData.address,
        contactPersons: formData.contactPersons
      };

      const result = await RetailStoreApi.update(updatedStore);
      setRetailStores(prev => prev.map(s => s.storeId === editingStore.storeId ? result : s));
      setEditingStore(null);
      setShowAddModal(false);
      resetForm();
      alert('Retail store updated successfully');
    } catch (error) {
      alert(`Failed to update retail store: ${error.message}`);
    }
  };

  const handleDeleteStore = async (storeId) => {
    if (window.confirm('Are you sure you want to delete this retail store?')) {
      try {
        // Note: Implement delete functionality based on your backend requirements
        alert('Delete functionality would be implemented based on your backend requirements');
      } catch (error) {
        alert(`Failed to delete retail store: ${error.message}`);
      }
    }
  };

  const handleBlockStore = async (storeId) => {
    if (window.confirm('Are you sure you want to block this retail store account?')) {
      try {
        const updatedStore = await RetailStoreApi.blockRetailStore(storeId);
        setRetailStores(prev => prev.map(s => s.storeId === storeId ? updatedStore : s));
        alert('Retail store account blocked successfully');
      } catch (error) {
        alert(`Failed to block retail store: ${error.message}`);
      }
    }
  };

  const handleUnblockStore = async (storeId) => {
    if (window.confirm('Are you sure you want to unblock this retail store account?')) {
      try {
        const updatedStore = await RetailStoreApi.unblockRetailStore(storeId);
        setRetailStores(prev => prev.map(s => s.storeId === storeId ? updatedStore : s));
        alert('Retail store account unblocked successfully');
      } catch (error) {
        alert(`Failed to unblock retail store: ${error.message}`);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      storeName: '',
      storeEmail: '',
      passwordHash: '',
      address: {
        streetNumber: '',
        streetName: '',
        suburb: '',
        city: '',
        province: '',
        postalCode: '',
        country: 'South Africa'
      },
      contactPersons: [{
        firstName: '',
        lastName: '',
        emailAddress: '',
        cellPhoneNumber: ''
      }]
    });
  };

  const openEditModal = (store) => {
    setEditingStore(store);
    setFormData({
      storeName: store.storeName || '',
      storeEmail: store.storeEmail || '',
      passwordHash: '', // Don't show existing password
      address: store.address || {
        streetNumber: '',
        streetName: '',
        suburb: '',
        city: '',
        province: '',
        postalCode: '',
        country: 'South Africa'
      },
      contactPersons: store.contactPersons || [{
        firstName: '',
        lastName: '',
        emailAddress: '',
        cellPhoneNumber: ''
      }]
    });
    setShowAddModal(true);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingStore(null);
    resetForm();
  };

  const filteredStores = retailStores.filter(store =>
    store.storeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    store.storeEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    store.address?.city?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div className="loading-text">Loading retail stores...</div>
      </div>
    );
  }

  return (
    <div className="retail-store-management">
      {/* Header */}
      <div className="management-header">
        <div className="management-title">
          <Store size={24} color="#6366f1" />
          <h2>Retail Store Management</h2>
        </div>
        <button
          className="add-button"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={20} color="#FFFFFF" />
          <span>Add Store</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="search-container">
        <div className="search-bar">
          <Search size={20} color="#6b7280" />
          <input
            type="text"
            className="search-input"
            placeholder="Search stores by name, email, or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="filter-button">
          <Filter size={20} color="#6b7280" />
          <span>Filter</span>
        </button>
      </div>

      {/* Stores List */}
      <div className="retail-stores-container">
        {filteredStores.length === 0 ? (
          <div className="no-stores-container">
            <Store size={48} color="#d1d5db" />
            <div className="no-stores-title">No Retail Stores Found</div>
            <div className="no-stores-subtitle">
              {searchQuery ? 'Try adjusting your search criteria' : 'Add your first retail store to get started'}
            </div>
          </div>
        ) : (
          filteredStores.map(store => (
            <div key={store.storeId} className="retail-store-card">
              <div className="retail-store-header">
                <div className="retail-store-info">
                  <div className="retail-store-name">{store.storeName}</div>
                  <div className="retail-store-email">{store.storeEmail}</div>
                </div>
                <div className="retail-store-actions">
                  <button
                    className="action-button"
                    onClick={() => openEditModal(store)}
                    title="Edit Store"
                  >
                    <Edit3 size={16} color="#6366f1" />
                  </button>
                  <button
                    className="action-button"
                    onClick={() => handleDeleteStore(store.storeId)}
                    title="Delete Store"
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </button>
                  {(store.isActive !== undefined ? store.isActive : store.active) ? (
                    <button
                      className="action-button"
                      onClick={() => handleBlockStore(store.storeId)}
                      title="Block Store"
                    >
                      <Ban size={16} color="#f59e0b" />
                    </button>
                  ) : (
                    <button
                      className="action-button"
                      onClick={() => handleUnblockStore(store.storeId)}
                      title="Unblock Store"
                    >
                      <CheckCircle size={16} color="#10b981" />
                    </button>
                  )}
                </div>
              </div>

              <div className="retail-store-details">
                <div className="detail-row">
                  <Shield size={16} color={(store.isActive !== undefined ? store.isActive : store.active) ? "#10b981" : "#ef4444"} />
                  <span className="detail-label">Status:</span>
                  <span className={`detail-value ${(store.isActive !== undefined ? store.isActive : store.active) ? 'status-active' : 'status-blocked'}`}>
                    {(store.isActive !== undefined ? store.isActive : store.active) ? 'Active' : 'Blocked'}
                  </span>
                </div>
                {store.address && (
                  <div className="detail-row">
                    <MapPin size={16} color="#6b7280" />
                    <span className="detail-label">Address:</span>
                    <span className="detail-value">
                      {store.address.streetNumber} {store.address.streetName}, {store.address.city}
                    </span>
                  </div>
                )}

                {store.contactPersons && store.contactPersons.length > 0 && (
                  <div className="detail-row">
                    <User size={16} color="#6b7280" />
                    <span className="detail-label">Contact:</span>
                    <span className="detail-value">
                      {store.contactPersons[0].firstName} {store.contactPersons[0].lastName}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingStore ? 'Edit Retail Store' : 'Add New Retail Store'}
              </h3>
              <button className="close-button" onClick={closeModal}>
                <X size={20} color="#6b7280" />
              </button>
            </div>

            <div className="modal-content">
              {/* Store Information */}
              <div className="input-group">
                <label className="input-label">Store Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.storeName}
                  onChange={(e) => setFormData({...formData, storeName: e.target.value})}
                  placeholder="Enter store name"
                />
              </div>

              <div className="input-group">
                <label className="input-label">Store Email *</label>
                <input
                  type="email"
                  className="form-input"
                  value={formData.storeEmail}
                  onChange={(e) => setFormData({...formData, storeEmail: e.target.value})}
                  placeholder="Enter store email"
                />
              </div>

              {!editingStore && (
                <div className="input-group">
                  <label className="input-label">Password *</label>
                  <div className="password-input-container">
                    <input
                      type={showPassword ? "text" : "password"}
                      className="form-input"
                      value={formData.passwordHash}
                      onChange={(e) => setFormData({...formData, passwordHash: e.target.value})}
                      placeholder="Enter password"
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
              )}

              {/* Address Information */}
              <div className="form-section">
                <h4 className="section-title">Address Information</h4>
                <div className="form-row">
                  <div className="input-group half-width">
                    <label className="input-label">Street Number</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.address.streetNumber}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: {...formData.address, streetNumber: e.target.value}
                      })}
                      placeholder="123"
                    />
                  </div>
                  <div className="input-group half-width">
                    <label className="input-label">Street Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.address.streetName}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: {...formData.address, streetName: e.target.value}
                      })}
                      placeholder="Main Street"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="input-group half-width">
                    <label className="input-label">Suburb</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.address.suburb}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: {...formData.address, suburb: e.target.value}
                      })}
                      placeholder="Suburb"
                    />
                  </div>
                  <div className="input-group half-width">
                    <label className="input-label">City</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.address.city}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: {...formData.address, city: e.target.value}
                      })}
                      placeholder="City"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="input-group half-width">
                    <label className="input-label">Province</label>
                    <select
                      className="form-input"
                      value={formData.address.province}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: {...formData.address, province: e.target.value}
                      })}
                    >
                      <option value="">Select Province</option>
                      <option value="WESTERN_CAPE">Western Cape</option>
                      <option value="EASTERN_CAPE">Eastern Cape</option>
                      <option value="NORTHERN_CAPE">Northern Cape</option>
                      <option value="FREE_STATE">Free State</option>
                      <option value="KWAZULU_NATAL">KwaZulu-Natal</option>
                      <option value="NORTH_WEST">North West</option>
                      <option value="GAUTENG">Gauteng</option>
                      <option value="MPUMALANGA">Mpumalanga</option>
                      <option value="LIMPOPO">Limpopo</option>
                    </select>
                  </div>
                  <div className="input-group half-width">
                    <label className="input-label">Postal Code</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.address.postalCode}
                      onChange={(e) => setFormData({
                        ...formData,
                        address: {...formData.address, postalCode: e.target.value}
                      })}
                      placeholder="1234"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Person */}
              <div className="form-section">
                <h4 className="section-title">Contact Person</h4>
                <div className="form-row">
                  <div className="input-group half-width">
                    <label className="input-label">First Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.contactPersons[0].firstName}
                      onChange={(e) => setFormData({
                        ...formData,
                        contactPersons: [{
                          ...formData.contactPersons[0],
                          firstName: e.target.value
                        }]
                      })}
                      placeholder="First Name"
                    />
                  </div>
                  <div className="input-group half-width">
                    <label className="input-label">Last Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.contactPersons[0].lastName}
                      onChange={(e) => setFormData({
                        ...formData,
                        contactPersons: [{
                          ...formData.contactPersons[0],
                          lastName: e.target.value
                        }]
                      })}
                      placeholder="Last Name"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="input-group half-width">
                    <label className="input-label">Email</label>
                    <input
                      type="email"
                      className="form-input"
                      value={formData.contactPersons[0].emailAddress}
                      onChange={(e) => setFormData({
                        ...formData,
                        contactPersons: [{
                          ...formData.contactPersons[0],
                          emailAddress: e.target.value
                        }]
                      })}
                      placeholder="contact@example.com"
                    />
                  </div>
                  <div className="input-group half-width">
                    <label className="input-label">Phone</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={formData.contactPersons[0].cellPhoneNumber}
                      onChange={(e) => setFormData({
                        ...formData,
                        contactPersons: [{
                          ...formData.contactPersons[0],
                          cellPhoneNumber: e.target.value
                        }]
                      })}
                      placeholder="+27 12 345 6789"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="modal-footer">
              <button
                className="save-button"
                onClick={editingStore ? handleEditStore : handleAddStore}
              >
                <Save size={20} color="#FFFFFF" />
                <span>{editingStore ? 'Update Store' : 'Add Store'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RetailStoreManagement;
