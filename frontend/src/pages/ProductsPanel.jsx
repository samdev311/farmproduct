import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, Edit, Trash2, X, Upload, Sprout, Loader, AlertTriangle } from 'lucide-react';

const ProductsPanel = () => {
  const { user } = useAuth();
  const isAdmin = user && user.role === 'Admin';

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add' or 'edit'
  const [currentId, setCurrentId] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, [search, inStockOnly]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.getProducts(search, inStockOnly);
      if (res.success) {
        setProducts(res.products);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
      // Fallback local seed data
      setProducts([
        { id: 1, name: 'Organic Maize Flour', description: 'High quality milled maize flour from Rulindo fields.', price: 800, stock_quantity: 50, image_url: '/uploads/maize.jpg' },
        { id: 2, name: 'Irish Potatoes (Kinigi)', description: 'Premium Kinigi variety Irish potatoes, rich in taste.', price: 400, stock_quantity: 40, image_url: '/uploads/potatoes.jpg' },
        { id: 3, name: 'Dry Beans', description: 'Nutritious red dry beans harvested by cooperative members.', price: 1000, stock_quantity: 38, image_url: '/uploads/beans.jpg' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setModalType('add');
    setName('');
    setDescription('');
    setPrice('');
    setStockQuantity('');
    setImageFile(null);
    setImagePreview(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setModalType('edit');
    setCurrentId(product.id);
    setName(product.name);
    setDescription(product.description || '');
    setPrice(product.price);
    setStockQuantity(product.stock_quantity);
    setImageFile(null);
    setImagePreview(product.image_url ? `http://localhost:5000${product.image_url}` : null);
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !price || stockQuantity === undefined) {
      alert('Please fill in all required fields');
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('stock_quantity', stockQuantity);
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      let res;
      if (modalType === 'add') {
        res = await api.createProduct(formData);
      } else {
        res = await api.updateProduct(currentId, formData);
      }

      if (res.success) {
        setModalOpen(false);
        fetchProducts();
      } else {
        alert(res.message || 'Operation failed');
      }
    } catch (err) {
      console.error('Error submitting product form:', err);
      alert('Connection failed. Using dummy local data update.');
      
      // Classroom fallback simulation
      if (modalType === 'add') {
        const dummyNewProduct = {
          id: Date.now(),
          name,
          description,
          price: parseFloat(price),
          stock_quantity: parseInt(stockQuantity),
          image_url: imagePreview || '/uploads/default-product.png'
        };
        setProducts([dummyNewProduct, ...products]);
      } else {
        setProducts(products.map(p => p.id === currentId ? {
          ...p,
          name,
          description,
          price: parseFloat(price),
          stock_quantity: parseInt(stockQuantity),
          image_url: imagePreview || p.image_url
        } : p));
      }
      setModalOpen(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const res = await api.deleteProduct(id);
      if (res.success) {
        fetchProducts();
      } else {
        alert(res.message || 'Deletion failed');
      }
    } catch (err) {
      console.error('Error deleting product:', err);
      // Classroom fallback simulation
      setProducts(products.filter(p => p.id !== id));
    }
  };

  // Find low stock items (< 10)
  const lowStockProducts = products.filter(p => p.stock_quantity < 10);

  return (
    <div className="products-panel">
      {/* Search & Actions Bar */}
      <div className="action-bar-row">
        <div className="search-filter-wrapper">
          <div className="search-input-container">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              className="search-field"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <label className="checkbox-filter-label">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            <span>In stock only</span>
          </label>
        </div>

        {isAdmin && (
          <button className="btn btn-primary" onClick={handleOpenAddModal}>
            <Plus size={18} />
            <span>Add Product</span>
          </button>
        )}
      </div>

      {/* Low Stock Alerts */}
      {lowStockProducts.length > 0 && (
        <div className="low-stock-alert-banner">
          <AlertTriangle size={20} className="alert-icon" />
          <div className="alert-text-wrapper">
            <h4 className="alert-title">Low Stock Alert!</h4>
            <p className="alert-desc">
              The following products require restocking soon: {lowStockProducts.map(p => `"${p.name}" (${p.stock_quantity} left)`).join(', ')}
            </p>
          </div>
        </div>
      )}

      {/* Products Grid or Table */}
      {loading ? (
        <div className="loading-container">
          <Loader size={36} className="animate-spin text-green" />
          <p>Harvesting product logs...</p>
        </div>
      ) : products.length > 0 ? (
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Product Name</th>
                <th>Description</th>
                <th>Price (RWF)</th>
                <th>Stock Quantity</th>
                <th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const isInStock = product.stock_quantity > 0;
                const isLowStock = product.stock_quantity > 0 && product.stock_quantity < 10;
                
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="table-product-img-wrapper">
                        {product.image_url ? (
                          <img 
                            src={product.image_url.startsWith('http') || product.image_url.startsWith('blob') || product.image_url.startsWith('/uploads') ? (product.image_url.startsWith('/uploads') ? `http://localhost:5000${product.image_url}` : product.image_url) : '/uploads/default-product.png'} 
                            alt={product.name} 
                            className="table-product-img"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = '/uploads/default-product.png';
                            }}
                          />
                        ) : (
                          <Sprout size={24} className="text-light" />
                        )}
                      </div>
                    </td>
                    <td className="font-bold">{product.name}</td>
                    <td className="text-secondary text-sm max-w-xs truncate">{product.description || 'No description'}</td>
                    <td className="font-semibold">{parseFloat(product.price).toLocaleString()}</td>
                    <td>
                      <span className={`font-semibold ${isLowStock ? 'text-warning' : (!isInStock ? 'text-danger' : '')}`}>
                        {product.stock_quantity} kg
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${!isInStock ? 'badge-danger' : (isLowStock ? 'badge-warning' : 'badge-success')}`}>
                        {!isInStock ? 'Out of stock' : (isLowStock ? 'Low Stock' : 'In Stock')}
                      </span>
                    </td>
                    {isAdmin && (
                      <td>
                        <div className="table-actions">
                          <button className="action-icon-btn edit-btn" onClick={() => handleOpenEditModal(product)} title="Edit">
                            <Edit size={16} />
                          </button>
                          <button className="action-icon-btn delete-btn" onClick={() => handleDelete(product.id)} title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="no-data-alert">
          <p>No farm products found. Click "Add Product" to create one.</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">{modalType === 'add' ? 'Add Cooperative Product' : 'Edit Product Details'}</h3>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="product-form">
              {/* Product Name */}
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Maize Flour, Kinigi Potatoes"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              {/* Price & Stock */}
              <div className="form-row-two">
                <div className="form-group">
                  <label className="form-label">Unit Price (RWF / kg) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    placeholder="e.g. 800"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Quantity (kg) *</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    placeholder="e.g. 50"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label">Product Description</label>
                <textarea
                  className="form-control text-area-control"
                  rows="3"
                  placeholder="Provide grade, source sector, or harvesting details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Image Upload Box */}
              <div className="form-group">
                <label className="form-label">Product Image</label>
                <div className="image-upload-wrapper">
                  {imagePreview ? (
                    <div className="upload-preview-container">
                      <img src={imagePreview} alt="Preview" className="upload-preview-img" />
                      <button type="button" className="remove-preview-btn" onClick={() => { setImageFile(null); setImagePreview(null); }}>
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label className="upload-placeholder-box">
                      <Upload size={28} className="upload-box-icon" />
                      <span className="upload-box-text">Click to choose image file</span>
                      <span className="upload-box-sub">JPEG, PNG, WebP (Max 5MB)</span>
                      <input type="file" accept="image/*" className="hidden-file-input" onChange={handleImageChange} />
                    </label>
                  )}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="form-actions-row">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {modalType === 'add' ? 'Save Product' : 'Update Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .action-bar-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          gap: 1.5rem;
        }

        .search-filter-wrapper {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          flex: 1;
          max-width: 600px;
        }

        .search-input-container {
          position: relative;
          display: flex;
          align-items: center;
          flex: 1;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-light);
        }

        .search-field {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.5rem;
          border-radius: 10px;
          border: 1.5px solid var(--border-color);
          background-color: #ffffff;
          outline: none;
          transition: var(--transition);
        }
        .search-field:focus {
          border-color: var(--coop-green-light);
          box-shadow: 0 0 0 3px rgba(45, 90, 39, 0.1);
        }

        .checkbox-filter-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--text-secondary);
          cursor: pointer;
        }
        .checkbox-filter-label input {
          width: 16px;
          height: 16px;
          accent-color: var(--coop-green-light);
        }

        .low-stock-alert-banner {
          background-color: rgba(245, 158, 11, 0.08);
          border: 1.5px solid rgba(245, 158, 11, 0.2);
          border-radius: 12px;
          padding: 1rem 1.25rem;
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 2rem;
          animation: slideUp 0.3s ease;
        }

        .alert-icon {
          color: var(--warning);
          flex-shrink: 0;
          margin-top: 0.15rem;
        }

        .alert-title {
          font-size: 0.95rem;
          font-weight: 800;
          color: var(--warning);
        }

        .alert-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 0.1rem;
          font-weight: 600;
        }

        .table-product-img-wrapper {
          width: 48px;
          height: 48px;
          border-radius: 8px;
          overflow: hidden;
          background-color: var(--bg-main);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--border-color);
        }

        .table-product-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .table-actions {
          display: flex;
          gap: 0.5rem;
        }

        .action-icon-btn {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border: none;
          background: none;
          transition: var(--transition);
        }

        .edit-btn {
          color: var(--coop-green-light);
        }
        .edit-btn:hover {
          background-color: rgba(45, 90, 39, 0.08);
        }

        .delete-btn {
          color: var(--danger);
        }
        .delete-btn:hover {
          background-color: rgba(239, 68, 68, 0.08);
        }

        .form-row-two {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
        }

        .text-area-control {
          resize: vertical;
        }

        .image-upload-wrapper {
          border: 2px dashed var(--border-color);
          border-radius: 12px;
          padding: 1.5rem;
          text-align: center;
          background-color: #fafdfb;
          transition: var(--transition);
        }
        .image-upload-wrapper:hover {
          border-color: var(--coop-green-light);
        }

        .upload-placeholder-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
        }

        .upload-box-icon {
          color: var(--text-light);
          margin-bottom: 0.5rem;
        }

        .upload-box-text {
          font-weight: 700;
          font-size: 0.9rem;
          color: var(--text-primary);
        }

        .upload-box-sub {
          font-size: 0.75rem;
          color: var(--text-light);
          margin-top: 0.15rem;
        }

        .hidden-file-input {
          display: none;
        }

        .upload-preview-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .upload-preview-img {
          max-width: 150px;
          max-height: 120px;
          object-fit: cover;
          border-radius: 8px;
          border: 1px solid var(--border-color);
        }

        .remove-preview-btn {
          background-color: var(--danger);
          color: #ffffff;
          border: none;
          padding: 0.35rem 0.75rem;
          font-size: 0.8rem;
          font-weight: 700;
          border-radius: 6px;
          cursor: pointer;
          transition: var(--transition);
        }
        .remove-preview-btn:hover {
          background-color: #d32f2f;
        }

        .form-actions-row {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 2rem;
          border-top: 1px solid var(--border-color);
          padding-top: 1.25rem;
        }

        .font-bold {
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};

export default ProductsPanel;
