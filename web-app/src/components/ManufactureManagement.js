import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Factory, 
  Search,
  Filter,
  X,
  Save,
  Building
} from 'lucide-react';
import { ManufactureApi } from '../services';

const ManufactureManagement = () => {
  const [manufacturers, setManufacturers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingManufacturer, setEditingManufacturer] = useState(null);
  const [formData, setFormData] = useState({
    manufacturerName: ''
  });

  useEffect(() => {
    loadManufacturers();
  }, []);

  const loadManufacturers = async () => {
    try {
      setLoading(true);
      const manufacturersData = await ManufactureApi.getAll();
      setManufacturers(manufacturersData);
    } catch (error) {
      alert('Failed to load manufacturers');
      console.error('Error loading manufacturers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddManufacturer = async () => {
    if (!formData.manufacturerName) {
      alert('Please fill in manufacturer name');
      return;
    }

    try {
      const newManufacturer = await ManufactureApi.create(formData);
      setManufacturers(prev => [...prev, newManufacturer]);
      setShowAddModal(false);
      resetForm();
      alert('Manufacturer added successfully');
    } catch (error) {
      alert(`Failed to add manufacturer: ${error.message}`);
    }
  };

  const handleEditManufacturer = async () => {
    if (!editingManufacturer || !formData.manufacturerName) {
      alert('Please fill in manufacturer name');
      return;
    }

    try {
      const updatedManufacturer = {
        ...editingManufacturer,
        ...formData
      };

      const result = await ManufactureApi.update(updatedManufacturer);
      setManufacturers(prev => prev.map(m => m.manufacturerNumber === editingManufacturer.manufacturerNumber ? result : m));
      setEditingManufacturer(null);
      setShowAddModal(false);
      resetForm();
      alert('Manufacturer updated successfully');
    } catch (error) {
      alert(`Failed to update manufacturer: ${error.message}`);
    }
  };

  const handleDeleteManufacturer = async (manufacturerNumber) => {
    if (window.confirm('Are you sure you want to delete this manufacturer? This action cannot be undone.')) {
      try {
        await ManufactureApi.delete(manufacturerNumber);
        setManufacturers(prev => prev.filter(m => m.manufacturerNumber !== manufacturerNumber));
        alert('Manufacturer deleted successfully');
      } catch (error) {
        alert(`Failed to delete manufacturer: ${error.message}`);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      manufacturerName: ''
    });
  };

  const openEditModal = (manufacturer) => {
    setEditingManufacturer(manufacturer);
    setFormData({
      manufacturerName: manufacturer.manufacturerName || ''
    });
    setShowAddModal(true);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingManufacturer(null);
    resetForm();
  };

  const filteredManufacturers = manufacturers.filter(manufacturer =>
    manufacturer.manufacturerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderManufacturerCard = (manufacturer) => (
    <div key={manufacturer.manufacturerNumber} className="manufacturer-card">
      <div className="manufacturer-header">
        <div className="manufacturer-info">
          <h3 className="manufacturer-name">{manufacturer.manufacturerName}</h3>
          <p className="manufacturer-location">
            Manufacturer ID: {manufacturer.manufacturerNumber}
          </p>
        </div>
        <div className="manufacturer-actions">
          <button
            className="action-button"
            onClick={() => openEditModal(manufacturer)}
          >
            <Edit3 size={16} color="#3B82F6" />
          </button>
          <button
            className="action-button"
            onClick={() => handleDeleteManufacturer(manufacturer.manufacturerNumber)}
          >
            <Trash2 size={16} color="#EF4444" />
          </button>
        </div>
      </div>

      <div className="manufacturer-details">
        <div className="detail-row">
          <Factory size={16} color="#6B7280" />
          <span className="detail-label">ID:</span>
          <span className="detail-value">{manufacturer.manufacturerNumber}</span>
        </div>
        
        <div className="detail-row">
          <Building size={16} color="#6B7280" />
          <span className="detail-label">Name:</span>
          <span className="detail-value">{manufacturer.manufacturerName}</span>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading manufacturers...</p>
      </div>
    );
  }

  return (
    <div className="manufacture-management full-page">
      {/* Header */}
      <div className="management-header">
        <h2 className="management-title">Manufacturer Management</h2>
        <button
          className="add-button"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={20} color="#FFFFFF" />
          <span>Add Manufacturer</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="search-container">
        <div className="search-bar">
          <Search size={20} color="#6B7280" />
          <input
            type="text"
            className="search-input"
            placeholder="Search manufacturers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="filter-button">
          <Filter size={20} color="#F59E0B" />
        </button>
      </div>

      {/* Manufacturers List */}
      <div className="manufacturers-container">
        {filteredManufacturers.length > 0 ? (
          filteredManufacturers.map(renderManufacturerCard)
        ) : (
          <div className="no-manufacturers-container">
            <Factory size={64} color="#D1D5DB" />
            <h3 className="no-manufacturers-title">No manufacturers found</h3>
            <p className="no-manufacturers-subtitle">
              {searchQuery ? 'Try adjusting your search' : 'Add your first manufacturer to get started'}
            </p>
          </div>
        )}
      </div>

      {/* Add/Edit Manufacturer Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingManufacturer ? 'Edit Manufacturer' : 'Add New Manufacturer'}
              </h3>
              <button onClick={closeModal} className="close-button">
                <X size={24} color="#6B7280" />
              </button>
            </div>

            <div className="modal-content">
              {/* Manufacturer Name */}
              <div className="input-group">
                <label className="input-label">Manufacturer Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.manufacturerName}
                  onChange={(e) => setFormData({...formData, manufacturerName: e.target.value})}
                  placeholder="Enter manufacturer name"
                />
              </div>

              {/* Information Note */}
              <div className="info-card">
                <Factory size={20} color="#F59E0B" />
                <p className="info-text">
                  This manufacturer will be available for selection when creating products.
                </p>
              </div>
            </div>

            {/* Save Button */}
            <div className="modal-footer">
              <button
                className="save-button"
                onClick={editingManufacturer ? handleEditManufacturer : handleAddManufacturer}
              >
                <Save size={20} color="#FFFFFF" />
                <span>{editingManufacturer ? 'Update Manufacturer' : 'Add Manufacturer'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManufactureManagement;
