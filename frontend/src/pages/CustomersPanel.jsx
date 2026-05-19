import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Edit, Trash2, X, User, Phone, Mail, MapPin, Loader } from 'lucide-react';

const CustomersPanel = () => {
  const { user } = useAuth();
  const isAdmin = user && user.role === 'Admin';

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' or 'edit'
  const [currentId, setCurrentId] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.getCustomers(search);
      if (res.success) {
        setCustomers(res.customers);
      }
    } catch (err) {
      console.error('Failed to load customers:', err);
      // Fallback local seed data
      setCustomers([
        { id: 1, name: 'Kigali Grocery Ltd', phone: '0788123456', email: 'info@kigaligrocery.rw', address: 'Nyabugogo, Kigali' },
        { id: 2, name: 'Rulindo Boarding School', phone: '0788654321', email: 'info@rulindobs.ac.rw', address: 'Rulindo Town, Northern Province' },
        { id: 3, name: 'Marie Claire Uwineza', phone: '0783111222', email: 'marie.claire@gmail.com', address: 'Musanze, Northern Province' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setModalType('add');
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (cust) => {
    setModalType('edit');
    setCurrentId(cust.id);
    setName(cust.name);
    setPhone(cust.phone);
    setEmail(cust.email || '');
    setAddress(cust.address || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !phone) {
      alert('Please fill in required fields');
      return;
    }

    const payload = { name, phone, email, address };

    try {
      let res;
      if (modalType === 'add') {
        res = await api.createCustomer(payload);
      } else {
        res = await api.updateCustomer(currentId, payload);
      }

      if (res.success) {
        setModalOpen(false);
        fetchCustomers();
      } else {
        alert(res.message || 'Operation failed');
      }
    } catch (err) {
      console.error('Customer form submit failed:', err);
      alert('Connection issues. Adjusting mock local list.');
      
      // Classroom fallback simulation
      if (modalType === 'add') {
        const dummyNewCustomer = {
          id: Date.now(),
          ...payload
        };
        setCustomers([dummyNewCustomer, ...customers]);
      } else {
        setCustomers(customers.map(c => c.id === currentId ? {
          ...c,
          ...payload
        } : c));
      }
      setModalOpen(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) return;

    try {
      const res = await api.deleteCustomer(id);
      if (res.success) {
        fetchCustomers();
      } else {
        alert(res.message || 'Deletion failed');
      }
    } catch (err) {
      console.error('Error deleting customer:', err);
      // Classroom fallback simulation
      setCustomers(customers.filter(c => c.id !== id));
    }
  };

  return (
    <div className="customers-panel">
      {/* Search & Actions Bar */}
      <div className="action-bar-row">
        <div className="search-filter-wrapper">
          <div className="search-input-container">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search customers by name, phone, or location..."
              className="search-field"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={18} />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Customer table display */}
      {loading ? (
        <div className="loading-container">
          <Loader size={36} className="animate-spin text-green" />
          <p>Gathering customer registry...</p>
        </div>
      ) : customers.length > 0 ? (
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Phone Number</th>
                <th>Email Address</th>
                <th>Registered Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((cust) => (
                <tr key={cust.id}>
                  <td className="font-bold">
                    <div className="table-user-cell">
                      <div className="avatar-placeholder">
                        {cust.name.substring(0, 2).toUpperCase()}
                      </div>
                      <span>{cust.name}</span>
                    </div>
                  </td>
                  <td className="font-semibold">{cust.phone}</td>
                  <td className="text-secondary">{cust.email || 'N/A'}</td>
                  <td className="text-secondary max-w-xs truncate">{cust.address || 'N/A'}</td>
                  <td>
                    <div className="table-actions">
                      <button className="action-icon-btn edit-btn" onClick={() => handleOpenEditModal(cust)} title="Edit">
                        <Edit size={16} />
                      </button>
                      {isAdmin && (
                        <button className="action-icon-btn delete-btn" onClick={() => handleDelete(cust.id)} title="Delete">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="no-data-alert">
          <p>No cooperative customers registered. Click "Add Customer" to register one.</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">{modalType === 'add' ? 'Register New Customer' : 'Update Customer Record'}</h3>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="customer-form">
              {/* Customer Name */}
              <div className="form-group">
                <label className="form-label">Customer Name *</label>
                <div className="login-input-wrapper">
                  <User size={18} className="login-input-icon" />
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Kigali Wholesale House, Marie Claire"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <div className="login-input-wrapper">
                  <Phone size={18} className="login-input-icon" />
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="e.g. 0788000000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="login-input-wrapper">
                  <Mail size={18} className="login-input-icon" />
                  <input
                    type="email"
                    className="form-control"
                    placeholder="e.g. info@client.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Address */}
              <div className="form-group">
                <label className="form-label">Registered Address</label>
                <div className="login-input-wrapper">
                  <MapPin size={18} className="login-input-icon" />
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Nyarugenge, Kigali or Cyinzuzi, Rulindo"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="form-actions-row">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {modalType === 'add' ? 'Register Customer' : 'Update Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .table-user-cell {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .avatar-placeholder {
          width: 32px;
          height: 32px;
          background-color: #e8f5e9;
          color: var(--coop-green-light);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 800;
        }

        .login-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .login-input-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-light);
          pointer-events: none;
        }

        .customer-form .form-control {
          padding-left: 2.75rem;
        }

        .font-bold {
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};

export default CustomersPanel;
