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
    <div className="customers-panel-container">
      {/* Header Info Section */}
      <div className="panel-header-section">
        <div>
          <h2 className="panel-title-primary">Cooperative Customers</h2>
          <p className="panel-subtitle-secondary">
            Manage your cooperative buyers, wholesale distributors, and institutional clients.
          </p>
        </div>
        <button className="btn btn-primary add-cust-btn" onClick={handleOpenAddModal}>
          <Plus size={18} />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Modern Search & Stats Control */}
      <div className="search-stats-control-row">
        <div className="search-input-wrapper-premium">
          <Search size={18} className="search-icon-premium" />
          <input
            type="text"
            placeholder="Search by client name, contact phone, or destination city..."
            className="search-field-premium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear-btn" onClick={() => setSearch('')}>
              <X size={16} />
            </button>
          )}
        </div>
        
        <div className="results-badge-card">
          <span className="results-count-label">Registry Count:</span>
          <span className="results-count-value">{customers.length} Clients</span>
        </div>
      </div>

      {/* Main Customers List Layout */}
      {loading ? (
        <div className="loading-container-premium">
          <div className="spinner-glow-container">
            <Loader size={40} className="animate-spin-icon-coop" />
          </div>
          <p className="loading-message-premium">Syncing customer registry database...</p>
        </div>
      ) : customers.length > 0 ? (
        <>
          {/* DESKTOP TABLE VIEW */}
          <div className="desktop-table-view-container">
            <div className="table-responsive-premium">
              <table className="custom-table-premium">
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Phone Number</th>
                    <th>Email Address</th>
                    <th>Delivery Address</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((cust) => (
                    <tr key={cust.id} className="table-row-hover-animation">
                      <td>
                        <div className="table-user-cell-premium">
                          <div className="avatar-circle-premium">
                            {cust.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div className="user-text-details">
                            <span className="user-name-title">{cust.name}</span>
                            <span className="user-id-subtitle">ID: #{cust.id}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="phone-badge-premium">
                          <Phone size={12} className="badge-inline-icon" />
                          {cust.phone}
                        </span>
                      </td>
                      <td>
                        {cust.email ? (
                          <span className="email-link-premium">
                            <Mail size={12} className="badge-inline-icon" />
                            {cust.email}
                          </span>
                        ) : (
                          <span className="na-badge">No Email</span>
                        )}
                      </td>
                      <td>
                        {cust.address ? (
                          <span className="address-text-premium">
                            <MapPin size={12} className="badge-inline-icon" />
                            {cust.address}
                          </span>
                        ) : (
                          <span className="na-badge">No Address</span>
                        )}
                      </td>
                      <td>
                        <div className="table-actions-row-premium">
                          <button className="btn-action edit-btn-premium" onClick={() => handleOpenEditModal(cust)} title="Edit Client">
                            <Edit size={15} />
                            <span>Edit</span>
                          </button>
                          {isAdmin ? (
                            <button className="btn-action delete-btn-premium" onClick={() => handleDelete(cust.id)} title="Delete Client">
                              <Trash2 size={15} />
                              <span>Delete</span>
                            </button>
                          ) : (
                            <button className="btn-action delete-btn-premium disabled" disabled title="Admin role required to delete">
                              <Trash2 size={15} />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* MOBILE CARDS VIEW */}
          <div className="mobile-cards-view-container">
            <div className="cards-grid-premium">
              {customers.map((cust) => (
                <div key={cust.id} className="customer-card-premium">
                  <div className="card-top-row">
                    <div className="card-avatar-wrapper">
                      <div className="avatar-circle-premium">
                        {cust.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="card-name-details">
                        <h4 className="card-customer-name">{cust.name}</h4>
                        <span className="user-id-subtitle">Client ID: #{cust.id}</span>
                      </div>
                    </div>
                  </div>

                  <div className="card-info-body">
                    <div className="card-info-row">
                      <Phone size={14} className="card-info-icon" />
                      <span className="card-info-text">{cust.phone}</span>
                    </div>
                    <div className="card-info-row">
                      <Mail size={14} className="card-info-icon" />
                      <span className="card-info-text truncate">{cust.email || 'No email registered'}</span>
                    </div>
                    <div className="card-info-row">
                      <MapPin size={14} className="card-info-icon" />
                      <span className="card-info-text">{cust.address || 'No address registered'}</span>
                    </div>
                  </div>

                  <div className="card-actions-footer">
                    <button className="card-btn-action card-edit-btn" onClick={() => handleOpenEditModal(cust)}>
                      <Edit size={14} />
                      <span>Edit</span>
                    </button>
                    {isAdmin ? (
                      <button className="card-btn-action card-delete-btn" onClick={() => handleDelete(cust.id)}>
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </button>
                    ) : (
                      <button className="card-btn-action card-delete-btn disabled" disabled title="Admin required">
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="empty-state-card-premium">
          <User size={48} className="empty-state-icon" />
          <h3>No Clients Found</h3>
          <p>No customers matched your search query. Try typing another name or create a new registry.</p>
          {search && (
            <button className="btn btn-secondary btn-sm" onClick={() => setSearch('')}>
              Reset Search Filter
            </button>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content modal-content-premium">
            <div className="modal-header modal-header-premium">
              <div className="modal-title-wrapper">
                <User size={20} className="modal-title-icon-coop" />
                <h3 className="modal-title">{modalType === 'add' ? 'Register New Customer' : 'Update Customer Record'}</h3>
              </div>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="customer-form-premium">
              <div className="modal-scroll-body">
                {/* Customer Name */}
                <div className="form-group">
                  <label className="form-label-premium">Customer / Client Name <span className="required-star">*</span></label>
                  <div className="premium-input-wrapper">
                    <User size={18} className="premium-input-icon" />
                    <input
                      type="text"
                      className="form-control-premium"
                      placeholder="e.g. Kigali Wholesale Foods, Marie Claire"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div className="form-group">
                  <label className="form-label-premium">Phone Number <span className="required-star">*</span></label>
                  <div className="premium-input-wrapper">
                    <Phone size={18} className="premium-input-icon" />
                    <input
                      type="tel"
                      className="form-control-premium"
                      placeholder="e.g. +250 788 123 456"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="form-group">
                  <label className="form-label-premium">Email Address</label>
                  <div className="premium-input-wrapper">
                    <Mail size={18} className="premium-input-icon" />
                    <input
                      type="email"
                      className="form-control-premium"
                      placeholder="e.g. contact@kigaligrocery.rw"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="form-group">
                  <label className="form-label-premium">Delivery / Business Address</label>
                  <div className="premium-input-wrapper">
                    <MapPin size={18} className="premium-input-icon" />
                    <input
                      type="text"
                      className="form-control-premium"
                      placeholder="e.g. Nyabugogo, Sector 3, Kigali City"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="form-actions-row-premium">
                <button type="button" className="btn btn-secondary cancel-btn-modal" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary submit-btn-modal">
                  {modalType === 'add' ? 'Register Customer' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Styled specifically for the premium responsiveness & aesthetics */}
      <style>{`
        .customers-panel-container {
          display: flex;
          flex-direction: column;
          gap: 1.75rem;
          width: 100%;
          animation: fadeIn 0.4s ease-out;
        }

        .panel-header-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1.5rem;
          background: linear-gradient(135deg, var(--coop-green-dark), var(--coop-green-medium));
          padding: 1.75rem 2rem;
          border-radius: 20px;
          color: #ffffff;
          box-shadow: var(--shadow-md);
        }

        .panel-title-primary {
          font-size: 1.6rem;
          font-weight: 800;
          letter-spacing: -0.5px;
          margin-bottom: 0.25rem;
        }

        .panel-subtitle-secondary {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.75);
          font-weight: 400;
        }

        .add-cust-btn {
          box-shadow: 0 4px 14px rgba(76, 175, 80, 0.35);
          background-color: var(--coop-green-light);
          white-space: nowrap;
        }
        .add-cust-btn:hover {
          background-color: var(--coop-green-bright);
        }

        /* Search bar premium styles */
        .search-stats-control-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1.25rem;
          width: 100%;
        }

        .search-input-wrapper-premium {
          position: relative;
          display: flex;
          align-items: center;
          flex: 1;
        }

        .search-icon-premium {
          position: absolute;
          left: 1.25rem;
          color: var(--text-light);
          pointer-events: none;
        }

        .search-field-premium {
          width: 100%;
          padding: 0.9rem 2.75rem 0.9rem 3rem;
          border-radius: 16px;
          border: 1.5px solid var(--border-color);
          background-color: var(--bg-card);
          color: var(--text-primary);
          font-weight: 500;
          font-size: 0.95rem;
          outline: none;
          transition: var(--transition);
          box-shadow: var(--shadow-sm);
        }
        .search-field-premium:focus {
          border-color: var(--coop-green-light);
          box-shadow: 0 0 0 4px rgba(45, 90, 39, 0.1);
        }

        .search-clear-btn {
          position: absolute;
          right: 1.25rem;
          background: none;
          border: none;
          color: var(--text-light);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.25rem;
          border-radius: 50%;
          transition: var(--transition);
        }
        .search-clear-btn:hover {
          color: var(--danger);
          background-color: rgba(239, 68, 68, 0.08);
        }

        .results-badge-card {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background-color: var(--bg-card);
          border: 1.5px solid var(--border-color);
          padding: 0.85rem 1.25rem;
          border-radius: 16px;
          box-shadow: var(--shadow-sm);
          white-space: nowrap;
        }

        .results-count-label {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .results-count-value {
          font-size: 0.95rem;
          font-weight: 800;
          color: var(--coop-green-light);
        }

        /* Premium table aesthetics */
        .table-responsive-premium {
          background-color: var(--bg-card);
          border-radius: 20px;
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-md);
          overflow: hidden;
        }

        .custom-table-premium {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .custom-table-premium th {
          background-color: #f7faf8;
          padding: 1.2rem 1.5rem;
          font-weight: 800;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-secondary);
          border-bottom: 1.5px solid var(--border-color);
        }

        .custom-table-premium td {
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--border-color);
          color: var(--text-primary);
          font-size: 0.95rem;
          vertical-align: middle;
        }

        .table-row-hover-animation {
          transition: var(--transition);
        }
        .table-row-hover-animation:hover {
          background-color: rgba(45, 90, 39, 0.02);
        }

        .table-user-cell-premium {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .avatar-circle-premium {
          width: 42px;
          height: 42px;
          background: linear-gradient(135deg, #e8f5e9, #c8e6c9);
          color: var(--coop-green-light);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
          font-weight: 800;
          box-shadow: 0 2px 6px rgba(45, 90, 39, 0.1);
          border: 1px solid rgba(45, 90, 39, 0.1);
        }

        .user-text-details {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }

        .user-name-title {
          font-weight: 700;
          color: var(--text-primary);
          font-size: 0.95rem;
        }

        .user-id-subtitle {
          font-size: 0.75rem;
          color: var(--text-light);
          font-weight: 600;
        }

        .phone-badge-premium, .email-link-premium, .address-text-premium {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .badge-inline-icon {
          color: var(--coop-green-light);
        }

        .na-badge {
          display: inline-block;
          font-size: 0.75rem;
          background-color: var(--bg-main);
          color: var(--text-light);
          padding: 0.25rem 0.5rem;
          border-radius: 6px;
          font-weight: 600;
        }

        .table-actions-row-premium {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 0.5rem;
        }

        .btn-action {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.45rem 0.8rem;
          border-radius: 10px;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          border: none;
          transition: var(--transition);
        }

        .edit-btn-premium {
          background-color: rgba(45, 90, 39, 0.08);
          color: var(--coop-green-light);
        }
        .edit-btn-premium:hover {
          background-color: var(--coop-green-light);
          color: #ffffff;
          box-shadow: 0 4px 10px rgba(45, 90, 39, 0.15);
        }

        .delete-btn-premium {
          background-color: rgba(239, 68, 68, 0.08);
          color: var(--danger);
        }
        .delete-btn-premium:hover:not(.disabled) {
          background-color: var(--danger);
          color: #ffffff;
          box-shadow: 0 4px 10px rgba(239, 68, 68, 0.15);
        }
        .delete-btn-premium.disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .text-right {
          text-align: right;
        }

        /* MOBILE CARDS VIEW STYLES */
        .mobile-cards-view-container {
          display: none;
        }

        /* Empty state premium layout */
        .empty-state-card-premium {
          background-color: var(--bg-card);
          border-radius: 20px;
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-md);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
          text-align: center;
          gap: 0.75rem;
        }

        .empty-state-icon {
          color: var(--text-light);
          margin-bottom: 0.5rem;
        }

        .empty-state-card-premium h3 {
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .empty-state-card-premium p {
          font-size: 0.9rem;
          color: var(--text-secondary);
          max-width: 400px;
          margin-bottom: 0.75rem;
        }

        /* PREMIUM MODAL STYLING */
        .modal-content-premium {
          border-radius: 24px;
          padding: 0;
          overflow: hidden;
          max-width: 500px;
          box-shadow: 0 25px 50px -12px rgba(18, 41, 21, 0.25);
        }

        .modal-header-premium {
          background: linear-gradient(135deg, var(--coop-green-dark), var(--coop-green-medium));
          color: #ffffff;
          padding: 1.5rem;
          margin-bottom: 0;
          border-bottom: none;
        }

        .modal-title-wrapper {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .modal-title-icon-coop {
          color: var(--coop-green-bright);
        }

        .modal-header-premium .modal-title {
          color: #ffffff;
          font-size: 1.15rem;
          font-weight: 800;
        }

        .modal-header-premium .modal-close {
          color: rgba(255, 255, 255, 0.7);
          background-color: rgba(255, 255, 255, 0.1);
          padding: 0.35rem;
          border-radius: 50%;
        }
        .modal-header-premium .modal-close:hover {
          color: #ffffff;
          background-color: rgba(255, 255, 255, 0.2);
        }

        .customer-form-premium {
          display: flex;
          flex-direction: column;
        }

        .modal-scroll-body {
          padding: 1.75rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          max-height: 60vh;
          overflow-y: auto;
        }

        .form-label-premium {
          font-size: 0.8rem;
          font-weight: 800;
          color: var(--coop-green-dark);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 0.4rem;
          display: block;
        }

        .required-star {
          color: var(--danger);
          font-weight: bold;
        }

        .premium-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
        }

        .premium-input-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-light);
          pointer-events: none;
        }

        .form-control-premium {
          width: 100%;
          padding: 0.85rem 1rem 0.85rem 2.75rem;
          border-radius: 12px;
          border: 1.5px solid var(--border-color);
          background-color: rgba(244, 247, 245, 0.5);
          outline: none;
          font-size: 0.95rem;
          transition: var(--transition);
          color: var(--text-primary);
          font-weight: 500;
        }
        .form-control-premium:focus {
          border-color: var(--coop-green-light);
          background-color: #ffffff;
          box-shadow: 0 0 0 4px rgba(45, 90, 39, 0.08);
        }

        .form-actions-row-premium {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 0.75rem;
          padding: 1.25rem 1.75rem 1.75rem 1.75rem;
          background-color: #f7faf8;
          border-top: 1px solid var(--border-color);
        }

        .cancel-btn-modal {
          background-color: transparent;
          border: 1.5px solid var(--border-color);
          font-weight: 700;
        }
        .cancel-btn-modal:hover {
          background-color: rgba(0, 0, 0, 0.02);
        }

        .submit-btn-modal {
          box-shadow: 0 4px 12px rgba(45, 90, 39, 0.2);
          font-weight: 700;
        }

        /* Loading Spinner Glow */
        .loading-container-premium {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          padding: 4rem 2rem;
          background-color: var(--bg-card);
          border-radius: 20px;
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-sm);
        }

        .spinner-glow-container {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.5rem;
          background-color: var(--coop-green-glow);
          border-radius: 50%;
        }

        .animate-spin-icon-coop {
          animation: spin 1.2s linear infinite;
          color: var(--coop-green-light);
        }

        .loading-message-premium {
          font-weight: 700;
          color: var(--text-secondary);
          font-size: 0.95rem;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* =========================================================================
           RESPONSIVE BREAKPOINTS
           ========================================================================= */
        @media (max-width: 900px) {
          .search-stats-control-row {
            flex-direction: column;
            align-items: stretch;
            gap: 0.75rem;
          }
          
          .results-badge-card {
            justify-content: center;
          }
        }

        @media (max-width: 768px) {
          .panel-header-section {
            flex-direction: column;
            align-items: stretch;
            gap: 1rem;
            text-align: center;
            padding: 1.5rem;
          }
          
          .add-cust-btn {
            width: 100%;
          }

          /* Show cards list on mobile, hide table */
          .desktop-table-view-container {
            display: none;
          }

          .mobile-cards-view-container {
            display: block;
          }

          .cards-grid-premium {
            display: grid;
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .customer-card-premium {
            background-color: var(--bg-card);
            border-radius: 18px;
            border: 1px solid var(--border-color);
            box-shadow: var(--shadow-sm);
            padding: 1.25rem;
            display: flex;
            flex-direction: column;
            gap: 1rem;
            transition: var(--transition);
          }
          .customer-card-premium:hover {
            transform: translateY(-2px);
            box-shadow: var(--shadow-md);
          }

          .card-top-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .card-avatar-wrapper {
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }

          .card-name-details {
            display: flex;
            flex-direction: column;
            gap: 0.1rem;
          }

          .card-customer-name {
            font-size: 1.05rem;
            font-weight: 800;
            color: var(--text-primary);
          }

          .card-info-body {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            background-color: #f7faf8;
            padding: 0.85rem 1rem;
            border-radius: 12px;
          }

          .card-info-row {
            display: flex;
            align-items: center;
            gap: 0.6rem;
            font-size: 0.85rem;
            color: var(--text-secondary);
            font-weight: 600;
          }

          .card-info-icon {
            color: var(--coop-green-light);
            flex-shrink: 0;
          }

          .card-info-text {
            word-break: break-all;
          }

          .card-actions-footer {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            width: 100%;
          }

          .card-btn-action {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.35rem;
            padding: 0.65rem 0.5rem;
            border-radius: 10px;
            font-size: 0.8rem;
            font-weight: 700;
            cursor: pointer;
            border: none;
            transition: var(--transition);
          }

          .card-edit-btn {
            background-color: rgba(45, 90, 39, 0.08);
            color: var(--coop-green-light);
          }
          .card-edit-btn:hover {
            background-color: var(--coop-green-light);
            color: #ffffff;
          }

          .card-delete-btn {
            background-color: rgba(239, 68, 68, 0.08);
            color: var(--danger);
          }
          .card-delete-btn:hover:not(.disabled) {
            background-color: var(--danger);
            color: #ffffff;
          }
          .card-delete-btn.disabled {
            opacity: 0.4;
            cursor: not-allowed;
          }
        }
      `}</style>
    </div>
  );
};

export default CustomersPanel;
