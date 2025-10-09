import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Shield, 
  Search,
  Filter,
  X,
  Save,
  User,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Key,
  Ban,
  CheckCircle
} from 'lucide-react';
import { AdminApi } from '../services';

const AdminManagement = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    passwordHash: '',
    phoneNumber: ''
  });

  useEffect(() => {
    loadAdmins();
  }, []);

  const loadAdmins = async () => {
    try {
      setLoading(true);
      const adminsData = await AdminApi.getAll();
      setAdmins(adminsData);
    } catch (error) {
      alert('Failed to load admins');
      console.error('Error loading admins:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = async () => {
    if (!formData.username || !formData.email || !formData.passwordHash) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const newAdmin = await AdminApi.create(formData);
      setAdmins(prev => [...prev, newAdmin]);
      setShowAddModal(false);
      resetForm();
      alert('Admin added successfully');
    } catch (error) {
      alert(`Failed to add admin: ${error.message}`);
    }
  };

  const handleEditAdmin = async () => {
    if (!editingAdmin || !formData.username || !formData.email) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const updatedAdmin = {
        ...editingAdmin,
        username: formData.username,
        email: formData.email,
        phoneNumber: formData.phoneNumber
      };

      const result = await AdminApi.update(updatedAdmin);
      setAdmins(prev => prev.map(a => a.adminId === editingAdmin.adminId ? result : a));
      setEditingAdmin(null);
      setShowAddModal(false);
      resetForm();
      alert('Admin updated successfully');
    } catch (error) {
      alert(`Failed to update admin: ${error.message}`);
    }
  };

  const handleDeleteAdmin = async (adminId) => {
    if (window.confirm('Are you sure you want to delete this admin?')) {
      try {
        await AdminApi.delete(adminId);
        setAdmins(prev => prev.filter(a => a.adminId !== adminId));
        alert('Admin deleted successfully');
      } catch (error) {
        alert(`Failed to delete admin: ${error.message}`);
      }
    }
  };

  const handleBlockAdmin = async (adminId) => {
    if (window.confirm('Are you sure you want to block this admin account?')) {
      try {
        const updatedAdmin = await AdminApi.blockAdmin(adminId);
        setAdmins(prev => prev.map(a => a.adminId === adminId ? updatedAdmin : a));
        alert('Admin account blocked successfully');
      } catch (error) {
        alert(`Failed to block admin: ${error.message}`);
      }
    }
  };

  const handleUnblockAdmin = async (adminId) => {
    if (window.confirm('Are you sure you want to unblock this admin account?')) {
      try {
        const updatedAdmin = await AdminApi.unblockAdmin(adminId);
        setAdmins(prev => prev.map(a => a.adminId === adminId ? updatedAdmin : a));
        alert('Admin account unblocked successfully');
      } catch (error) {
        alert(`Failed to unblock admin: ${error.message}`);
      }
    }
  };

  const handleUpdatePassword = async (adminId, newPassword) => {
    if (!newPassword) {
      alert('Please enter a new password');
      return;
    }

    try {
      await AdminApi.updatePassword({
        username: admins.find(a => a.adminId === adminId)?.username,
        passwordHash: newPassword
      });
      alert('Password updated successfully');
    } catch (error) {
      alert(`Failed to update password: ${error.message}`);
    }
  };

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      passwordHash: '',
      phoneNumber: ''
    });
  };

  const openEditModal = (admin) => {
    setEditingAdmin(admin);
    setFormData({
      username: admin.username || '',
      email: admin.email || '',
      passwordHash: '', // Don't show existing password
      phoneNumber: admin.phoneNumber || ''
    });
    setShowAddModal(true);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingAdmin(null);
    resetForm();
  };

  const filteredAdmins = admins.filter(admin =>
    admin.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    admin.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div className="loading-text">Loading admins...</div>
      </div>
    );
  }

  return (
    <div className="admin-management">
      {/* Header */}
      <div className="management-header">
        <div className="management-title">
          <Shield size={24} color="#6366f1" />
          <h2>Admin Management</h2>
        </div>
        <button
          className="add-button"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={20} color="#FFFFFF" />
          <span>Add Admin</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="search-container">
        <div className="search-bar">
          <Search size={20} color="#6b7280" />
          <input
            type="text"
            className="search-input"
            placeholder="Search admins by username or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="filter-button">
          <Filter size={20} color="#6b7280" />
          <span>Filter</span>
        </button>
      </div>

      {/* Admins List */}
      <div className="admins-container">
        {filteredAdmins.length === 0 ? (
          <div className="no-admins-container">
            <Shield size={48} color="#d1d5db" />
            <div className="no-admins-title">No Admins Found</div>
            <div className="no-admins-subtitle">
              {searchQuery ? 'Try adjusting your search criteria' : 'Add your first admin to get started'}
            </div>
          </div>
        ) : (
          filteredAdmins.map(admin => (
            <div key={admin.adminId} className="admin-card">
              <div className="admin-header">
                <div className="admin-info">
                  <div className="admin-name">{admin.username}</div>
                  <div className="admin-email">{admin.email}</div>
                </div>
                <div className="admin-actions">
                  <button
                    className="action-button"
                    onClick={() => openEditModal(admin)}
                    title="Edit Admin"
                  >
                    <Edit3 size={16} color="#6366f1" />
                  </button>
                  <button
                    className="action-button"
                    onClick={() => {
                      const newPassword = prompt('Enter new password:');
                      if (newPassword) {
                        handleUpdatePassword(admin.adminId, newPassword);
                      }
                    }}
                    title="Update Password"
                  >
                    <Key size={16} color="#f59e0b" />
                  </button>
                  <button
                    className="action-button"
                    onClick={() => handleDeleteAdmin(admin.adminId)}
                    title="Delete Admin"
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </button>
                  {(admin.isActive !== undefined ? admin.isActive : admin.active) ? (
                    <button
                      className="action-button"
                      onClick={() => handleBlockAdmin(admin.adminId)}
                      title="Block Admin"
                    >
                      <Ban size={16} color="#f59e0b" />
                    </button>
                  ) : (
                    <button
                      className="action-button"
                      onClick={() => handleUnblockAdmin(admin.adminId)}
                      title="Unblock Admin"
                    >
                      <CheckCircle size={16} color="#10b981" />
                    </button>
                  )}
                </div>
              </div>

              <div className="admin-details">
                <div className="detail-row">
                  <Shield size={16} color={(admin.isActive !== undefined ? admin.isActive : admin.active) ? "#10b981" : "#ef4444"} />
                  <span className="detail-label">Status:</span>
                  <span className={`detail-value ${(admin.isActive !== undefined ? admin.isActive : admin.active) ? 'status-active' : 'status-blocked'}`}>
                    {(admin.isActive !== undefined ? admin.isActive : admin.active) ? 'Active' : 'Blocked'}
                  </span>
                </div>
                {admin.phoneNumber && (
                  <div className="detail-row">
                    <Phone size={16} color="#6b7280" />
                    <span className="detail-label">Phone:</span>
                    <span className="detail-value">{admin.phoneNumber}</span>
                  </div>
                )}

                <div className="detail-row">
                  <Mail size={16} color="#6b7280" />
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{admin.email}</span>
                </div>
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
                {editingAdmin ? 'Edit Admin' : 'Add New Admin'}
              </h3>
              <button className="close-button" onClick={closeModal}>
                <X size={20} color="#6b7280" />
              </button>
            </div>

            <div className="modal-content">
              {/* Admin Information */}
              <div className="input-group">
                <label className="input-label">Username *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  placeholder="Enter username"
                />
              </div>

              <div className="input-group">
                <label className="input-label">Email *</label>
                <input
                  type="email"
                  className="form-input"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="Enter email address"
                />
              </div>

              {!editingAdmin && (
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

              <div className="input-group">
                <label className="input-label">Phone Number</label>
                <input
                  type="tel"
                  className="form-input"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  placeholder="Enter phone number"
                />
              </div>

              {editingAdmin && (
                <div className="info-card">
                  <div className="info-text">
                    <Key size={16} color="#6b7280" />
                    <span>To update password, use the key icon in the admin list</span>
                  </div>
                </div>
              )}
            </div>

            {/* Save Button */}
            <div className="modal-footer">
              <button
                className="save-button"
                onClick={editingAdmin ? handleEditAdmin : handleAddAdmin}
              >
                <Save size={20} color="#FFFFFF" />
                <span>{editingAdmin ? 'Update Admin' : 'Add Admin'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManagement;
