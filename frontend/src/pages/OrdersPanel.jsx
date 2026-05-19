import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Plus, X, Eye, Printer, ShoppingCart, User, Sprout, Loader, Trash2, Calendar, FileText } from 'lucide-react';

const OrdersPanel = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // New Order Form states
  const [customerId, setCustomerId] = useState('');
  const [orderItems, setOrderItems] = useState([{ product_id: '', quantity: 1, max_stock: 0, price: 0 }]);
  const [createDelivery, setCreateDelivery] = useState(false);
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');

  useEffect(() => {
    fetchOrders();
    loadFormSupportData();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getOrders();
      if (res.success) {
        setOrders(res.orders);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
      // Fallback local seed data
      setOrders([
        { id: 1, customer_name: 'Kigali Grocery Ltd', total_amount: 1500000, status: 'Paid', order_date: new Date().toISOString(), recorder_name: 'Admin' },
        { id: 2, customer_name: 'Rulindo Boarding School', total_amount: 2000000, status: 'Paid', order_date: new Date().toISOString(), recorder_name: 'Admin' },
        { id: 3, customer_name: 'Marie Claire Uwineza', total_amount: 750000, status: 'Paid', order_date: new Date().toISOString(), recorder_name: 'Admin' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const loadFormSupportData = async () => {
    try {
      const custRes = await api.getCustomers();
      if (custRes.success) setCustomers(custRes.customers);
      
      const prodRes = await api.getProducts('', true); // load only products in stock
      if (prodRes.success) setProducts(prodRes.products);
    } catch (err) {
      console.error('Failed to load support databases:', err);
      // Dummy fallbacks
      setCustomers([
        { id: 1, name: 'Kigali Grocery Ltd', phone: '0788123456', address: 'Nyabugogo, Kigali' },
        { id: 2, name: 'Rulindo Boarding School', phone: '0788654321', address: 'Rulindo Town' },
        { id: 3, name: 'Marie Claire Uwineza', phone: '0783111222', address: 'Musanze' }
      ]);
      setProducts([
        { id: 1, name: 'Organic Maize Flour', price: 800, stock_quantity: 50 },
        { id: 2, name: 'Irish Potatoes (Kinigi)', price: 400, stock_quantity: 40 },
        { id: 3, name: 'Dry Beans', price: 1000, stock_quantity: 38 }
      ]);
    }
  };

  // Add Item Line
  const handleAddItemLine = () => {
    setOrderItems([...orderItems, { product_id: '', quantity: 1, max_stock: 0, price: 0 }]);
  };

  // Remove Item Line
  const handleRemoveItemLine = (idx) => {
    if (orderItems.length === 1) return;
    setOrderItems(orderItems.filter((_, i) => i !== idx));
  };

  // Update Item Line Attributes
  const handleItemAttributeChange = (idx, field, val) => {
    const newItems = [...orderItems];
    if (field === 'product_id') {
      const selectedProduct = products.find(p => p.id === parseInt(val));
      newItems[idx].product_id = val;
      newItems[idx].price = selectedProduct ? selectedProduct.price : 0;
      newItems[idx].max_stock = selectedProduct ? selectedProduct.stock_quantity : 0;
      newItems[idx].quantity = 1;
    } else if (field === 'quantity') {
      newItems[idx].quantity = parseInt(val) || 1;
    }
    setOrderItems(newItems);
  };

  // Calculate Order Grand Total
  const calculateGrandTotal = () => {
    return orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  // Place Order Submit
  const handlePlaceOrderSubmit = async (e) => {
    e.preventDefault();
    if (!customerId) {
      alert('Please select a customer');
      return;
    }

    const hasInvalidItems = orderItems.some(item => !item.product_id || item.quantity <= 0);
    if (hasInvalidItems) {
      alert('Please configure all product lines correctly');
      return;
    }

    const payload = {
      customer_id: parseInt(customerId),
      items: orderItems.map(item => ({
        product_id: parseInt(item.product_id),
        quantity: item.quantity
      })),
      create_delivery: createDelivery,
      driver_name: driverName,
      driver_phone: driverPhone,
      destination_address: destinationAddress
    };

    try {
      const res = await api.createOrder(payload);
      if (res.success) {
        setAddModalOpen(false);
        fetchOrders();
      } else {
        alert(res.message || 'Failed to place order');
      }
    } catch (err) {
      console.error('Failed to create order transaction:', err);
      alert('Connection issue. Mocking order processing.');
      
      // Classroom fallback simulation
      const customer = customers.find(c => c.id === parseInt(customerId));
      const dummyNewOrder = {
        id: Date.now(),
        customer_name: customer ? customer.name : 'Registered Client',
        total_amount: calculateGrandTotal(),
        status: 'Pending',
        order_date: new Date().toISOString(),
        recorder_name: 'Admin'
      };
      setOrders([dummyNewOrder, ...orders]);
      setAddModalOpen(false);
    }
  };

  // Open Invoice details
  const handleOpenInvoice = async (orderId) => {
    try {
      const res = await api.getOrderById(orderId);
      if (res.success) {
        setSelectedOrder(res.order);
        setInvoiceModalOpen(true);
      }
    } catch (err) {
      console.error('Error fetching invoice payload:', err);
      // Construct fallback invoice using mock lists
      const parentOrder = orders.find(o => o.id === orderId);
      const items = orderItems.map((item, idx) => {
        const prod = products.find(p => p.id === parseInt(item.product_id)) || products[0];
        return {
          id: idx + 1,
          product_name: prod.name,
          quantity: item.quantity,
          unit_price: prod.price,
          subtotal: prod.price * item.quantity
        };
      });

      setSelectedOrder({
        id: orderId,
        customer_name: parentOrder ? parentOrder.customer_name : 'Valued Customer',
        customer_phone: '0788111222',
        customer_address: 'Rulindo District',
        customer_email: 'customer@gmail.com',
        order_date: parentOrder ? parentOrder.order_date : new Date().toISOString(),
        total_amount: parentOrder ? parentOrder.total_amount : 1500000,
        status: parentOrder ? parentOrder.status : 'Paid',
        recorder_name: parentOrder ? parentOrder.recorder_name : 'Staff',
        items: items
      });
      setInvoiceModalOpen(true);
    }
  };

  const handlePrintInvoice = () => {
    const printContents = document.getElementById('invoice-printable-area').innerHTML;
    const originalContents = document.body.innerHTML;

    // Open print dialog for just the invoice
    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload(); // Reload to restore React state cleanly
  };

  return (
    <div className="orders-panel">
      {/* Search & Actions Bar */}
      <div className="action-bar-row">
        <div className="search-filter-wrapper">
          <h2 className="section-title">Cooperative Transaction Log</h2>
        </div>

        <button className="btn btn-primary" onClick={() => setAddModalOpen(true)}>
          <Plus size={18} />
          <span>New Order</span>
        </button>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="loading-container">
          <Loader size={36} className="animate-spin text-green" />
          <p>Analyzing order databases...</p>
        </div>
      ) : orders.length > 0 ? (
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Order Date</th>
                <th>Customer</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Recorded By</th>
                <th>Invoice</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="font-semibold"># {ord.id}</td>
                  <td className="text-secondary text-sm">
                    {new Date(ord.order_date).toLocaleDateString(undefined, { 
                      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                    })}
                  </td>
                  <td className="font-bold">{ord.customer_name}</td>
                  <td className="font-bold text-green">RWF {parseFloat(ord.total_amount).toLocaleString()}</td>
                  <td>
                    <span className={`badge ${ord.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                      {ord.status}
                    </span>
                  </td>
                  <td className="text-secondary">{ord.recorder_name}</td>
                  <td>
                    <button className="action-icon-btn edit-btn" onClick={() => handleOpenInvoice(ord.id)} title="View Invoice">
                      <Eye size={16} />
                      <span className="text-sm font-semibold ml-1">Invoice</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="no-data-alert">
          <p>No orders registered yet. Click "New Order" to place one.</p>
        </div>
      )}

      {/* New Order Creation Modal */}
      {addModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content large-modal">
            <div className="modal-header">
              <h3 className="modal-title">Record Cooperative Sale Order</h3>
              <button className="modal-close" onClick={() => setAddModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handlePlaceOrderSubmit} className="order-form">
              {/* Customer Selector */}
              <div className="form-group">
                <label className="form-label">Select Customer *</label>
                <select 
                  className="form-control" 
                  value={customerId} 
                  onChange={(e) => {
                    setCustomerId(e.target.value);
                    const selectedCust = customers.find(c => c.id === parseInt(e.target.value));
                    if (selectedCust) setDestinationAddress(selectedCust.address || '');
                  }}
                  required
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                  ))}
                </select>
              </div>

              {/* Dynamic Line Items */}
              <div className="order-lines-section">
                <h4 className="lines-title">Ordered Product Lines *</h4>
                
                {orderItems.map((item, idx) => (
                  <div key={idx} className="order-line-row">
                    {/* Product select */}
                    <div className="form-group line-product-select">
                      <select
                        className="form-control"
                        value={item.product_id}
                        onChange={(e) => handleItemAttributeChange(idx, 'product_id', e.target.value)}
                        required
                      >
                        <option value="">-- Choose Product --</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} (RWF {p.price}/kg) [Stock: {p.stock_quantity}kg]
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quantity */}
                    <div className="form-group line-qty-input">
                      <input
                        type="number"
                        min="1"
                        max={item.max_stock || undefined}
                        className="form-control"
                        placeholder="Qty kg"
                        value={item.quantity}
                        onChange={(e) => handleItemAttributeChange(idx, 'quantity', e.target.value)}
                        required
                      />
                    </div>

                    {/* Price read-only */}
                    <div className="line-price-display">
                      <span className="text-secondary text-sm">x RWF {item.price.toLocaleString()}</span>
                    </div>

                    {/* Subtotal */}
                    <div className="line-subtotal-display">
                      <span className="font-bold text-green">RWF {(item.price * item.quantity).toLocaleString()}</span>
                    </div>

                    {/* Remove */}
                    <button type="button" className="line-remove-btn" onClick={() => handleRemoveItemLine(idx)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}

                <button type="button" className="btn btn-secondary btn-sm mt-2" onClick={handleAddItemLine}>
                  <Plus size={14} />
                  <span>Add Line Item</span>
                </button>
              </div>

              {/* Order total banner */}
              <div className="grand-total-banner">
                <span>Grand Total:</span>
                <span className="grand-total-amount">RWF {calculateGrandTotal().toLocaleString()}</span>
              </div>

              {/* Toggle Delivery tracking */}
              <div className="delivery-toggle-wrapper">
                <label className="checkbox-filter-label">
                  <input
                    type="checkbox"
                    checked={createDelivery}
                    onChange={(e) => setCreateDelivery(e.target.checked)}
                  />
                  <span className="font-bold text-primary">Arrange Delivery Logistics for this Order</span>
                </label>
              </div>

              {createDelivery && (
                <div className="delivery-logistics-form card">
                  <h4 className="lines-title">Delivery Details</h4>
                  
                  <div className="form-row-two">
                    <div className="form-group">
                      <label className="form-label">Driver Name</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. Jean Kipenzi"
                        value={driverName}
                        onChange={(e) => setDriverName(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Driver Phone</label>
                      <input 
                        type="tel" 
                        className="form-control" 
                        placeholder="e.g. 0788000111"
                        value={driverPhone}
                        onChange={(e) => setDriverPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Destination Address *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="e.g. Sector Cyinzuzi, Rulindo or Nyarugenge, Kigali"
                      value={destinationAddress}
                      onChange={(e) => setDestinationAddress(e.target.value)}
                      required={createDelivery}
                    />
                  </div>
                </div>
              )}

              {/* Submit Buttons */}
              <div className="form-actions-row">
                <button type="button" className="btn btn-secondary" onClick={() => setAddModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Place Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {invoiceModalOpen && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-content large-modal max-w-4xl">
            <div className="modal-header">
              <h3 className="modal-title">Official Cooperative Invoice</h3>
              <button className="modal-close" onClick={() => setInvoiceModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {/* Printable Invoice Container */}
            <div className="invoice-modal-body">
              <div id="invoice-printable-area" className="invoice-container">
                {/* Header coordinates */}
                <div className="invoice-top-header">
                  {/* Left: Cooperative Branding */}
                  <div className="invoice-brand-left">
                    <div className="invoice-brand-badge">
                      <Sprout size={28} />
                    </div>
                    <div>
                      <h2 className="inv-brand-name">TWIHAZE MU BIRIBWA COOPERATIVE</h2>
                      <p className="inv-brand-sub">Rulindo District, Cyinzuzi Sector, Rwanda</p>
                      <p className="inv-brand-sub">Email: operations@twihaze.org | Tel: +250 788 123 456</p>
                    </div>
                  </div>

                  {/* Right: Invoice Meta */}
                  <div className="invoice-meta-right">
                    <h1 className="invoice-title-text">INVOICE</h1>
                    <p className="inv-meta-line"><strong>Invoice No:</strong> INV-{selectedOrder.id}</p>
                    <p className="inv-meta-line"><strong>Date Issued:</strong> {new Date(selectedOrder.order_date).toLocaleDateString()}</p>
                    <p className="inv-meta-line">
                      <strong>Payment Status:</strong> 
                      <span className={`badge ml-1 ${selectedOrder.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                        {selectedOrder.status}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="invoice-addresses-row">
                  {/* Billed To */}
                  <div className="invoice-address-col">
                    <h4 className="address-section-title">Billed To (Customer):</h4>
                    <p className="address-name">{selectedOrder.customer_name}</p>
                    <p className="address-line"><strong>Phone:</strong> {selectedOrder.customer_phone}</p>
                    <p className="address-line"><strong>Email:</strong> {selectedOrder.customer_email || 'N/A'}</p>
                    <p className="address-line"><strong>Address:</strong> {selectedOrder.customer_address || 'N/A'}</p>
                  </div>

                  {/* Issued By */}
                  <div className="invoice-address-col text-right">
                    <h4 className="address-section-title">Issued By:</h4>
                    <p className="address-name">Twihaze Mu Biribwa Coop</p>
                    <p className="address-line"><strong>Registrar Staff:</strong> {selectedOrder.recorder_name}</p>
                    <p className="address-line"><strong>Rulindo, Cyinzuzi</strong></p>
                  </div>
                </div>

                {/* Items Table */}
                <table className="invoice-items-table">
                  <thead>
                    <tr>
                      <th>Product Description</th>
                      <th className="text-right">Unit Price</th>
                      <th className="text-right">Quantity</th>
                      <th className="text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items && selectedOrder.items.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="invoice-product-name">{item.product_name}</div>
                        </td>
                        <td className="text-right">RWF {parseFloat(item.unit_price).toLocaleString()}</td>
                        <td className="text-right">{item.quantity} kg</td>
                        <td className="text-right font-bold text-green">RWF {parseFloat(item.subtotal).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Footer Total */}
                <div className="invoice-footer-total-row">
                  <div className="inv-signature-box">
                    <p className="signature-line-text">Authorized Signature</p>
                    <div className="signature-line"></div>
                  </div>
                  <div className="inv-totals-box">
                    <div className="inv-totals-line">
                      <span>Subtotal Amount:</span>
                      <span>RWF {parseFloat(selectedOrder.total_amount).toLocaleString()}</span>
                    </div>
                    <div className="inv-totals-line">
                      <span>Delivery Logistics Fee:</span>
                      <span>RWF 0</span>
                    </div>
                    <div className="inv-totals-line grand-total">
                      <span>Grand Total:</span>
                      <span>RWF {parseFloat(selectedOrder.total_amount).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="invoice-bottom-terms">
                  <p className="terms-header">Thank you for your business!</p>
                  <p className="terms-text">This is a system-generated electronic invoice for Twihaze Mu Biribwa Cooperative transactions.</p>
                </div>
              </div>

              {/* Invoice Action Buttons */}
              <div className="form-actions-row">
                <button type="button" className="btn btn-secondary" onClick={() => setInvoiceModalOpen(false)}>
                  Close
                </button>
                <button type="button" className="btn btn-primary" onClick={handlePrintInvoice}>
                  <Printer size={18} />
                  <span>Print Invoice</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .section-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .large-modal {
          max-width: 900px;
        }

        .order-lines-section {
          margin: 1.5rem 0;
          border-top: 1px solid var(--border-color);
          padding-top: 1.25rem;
        }

        .lines-title {
          font-size: 0.95rem;
          font-weight: 800;
          color: var(--coop-green-dark);
          margin-bottom: 1rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .order-line-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 0.75rem;
          background-color: #fafdfb;
          padding: 0.75rem;
          border-radius: 8px;
          border: 1px solid var(--border-color);
        }

        .line-product-select {
          flex: 2;
          margin-bottom: 0;
        }

        .line-qty-input {
          flex: 1;
          margin-bottom: 0;
        }

        .line-price-display {
          width: 100px;
          text-align: center;
          font-weight: 600;
        }

        .line-subtotal-display {
          width: 130px;
          text-align: right;
          font-size: 0.95rem;
        }

        .line-remove-btn {
          color: var(--danger);
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 6px;
          transition: var(--transition);
        }
        .line-remove-btn:hover {
          background-color: rgba(239, 68, 68, 0.08);
        }

        .grand-total-banner {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 1rem;
          background-color: var(--coop-green-glow);
          border: 1.5px solid var(--coop-green-light);
          padding: 1rem 1.5rem;
          border-radius: 12px;
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--coop-green-dark);
          margin-top: 1rem;
        }

        .grand-total-amount {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--coop-green-light);
        }

        .delivery-toggle-wrapper {
          margin: 1.5rem 0 1rem 0;
        }

        .delivery-logistics-form {
          animation: slideUp 0.3s ease;
          padding: 1.25rem !important;
          margin-bottom: 1.5rem;
          background-color: #fafdfb;
        }

        /* Invoice specific styling */
        .invoice-container {
          background-color: #ffffff;
          padding: 2.5rem;
          border-radius: 12px;
          border: 1px solid var(--border-color);
        }

        .invoice-top-header {
          display: flex;
          justify-content: space-between;
          border-bottom: 2px solid var(--coop-green-light);
          padding-bottom: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .invoice-brand-left {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .invoice-brand-badge {
          width: 56px;
          height: 56px;
          border-radius: 12px;
          background-color: var(--coop-green-light);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .inv-brand-name {
          font-size: 1.1rem;
          font-weight: 800;
          color: var(--coop-green-dark);
        }

        .inv-brand-sub {
          font-size: 0.75rem;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .invoice-meta-right {
          text-align: right;
        }

        .invoice-title-text {
          font-size: 2rem;
          font-weight: 900;
          color: var(--coop-green-light);
          letter-spacing: 1px;
          margin-bottom: 0.5rem;
        }

        .inv-meta-line {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-bottom: 0.15rem;
        }

        .invoice-addresses-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-bottom: 2rem;
        }

        .address-section-title {
          font-size: 0.8rem;
          font-weight: 800;
          color: var(--text-light);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 0.5rem;
        }

        .address-name {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.25rem;
        }

        .address-line {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-bottom: 0.1rem;
        }

        .text-right {
          text-align: right;
        }

        .invoice-items-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 2rem;
        }

        .invoice-items-table th {
          background-color: var(--bg-main);
          padding: 0.85rem 1rem;
          font-size: 0.8rem;
          font-weight: 800;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 2px solid var(--border-color);
        }

        .invoice-items-table td {
          padding: 1rem;
          border-bottom: 1px solid var(--border-color);
          font-size: 0.95rem;
        }

        .invoice-product-name {
          font-weight: 700;
          color: var(--text-primary);
        }

        .invoice-footer-total-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 2rem;
        }

        .inv-signature-box {
          width: 250px;
        }

        .signature-line-text {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-secondary);
          margin-bottom: 2rem;
        }

        .signature-line {
          border-bottom: 1.5px solid var(--text-light);
          width: 100%;
        }

        .inv-totals-box {
          width: 320px;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .inv-totals-line {
          display: flex;
          justify-content: space-between;
          font-size: 0.85rem;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .inv-totals-line.grand-total {
          border-top: 2px solid var(--coop-green-light);
          padding-top: 0.5rem;
          font-size: 1.2rem;
          font-weight: 800;
          color: var(--coop-green-dark);
        }

        .invoice-bottom-terms {
          border-top: 1px solid var(--border-color);
          padding-top: 1.5rem;
          text-align: center;
        }

        .terms-header {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--coop-green-light);
          margin-bottom: 0.25rem;
        }

        .terms-text {
          font-size: 0.75rem;
          color: var(--text-light);
          font-weight: 500;
        }

        .text-green {
          color: var(--coop-green-light);
        }

        .ml-1 {
          margin-left: 0.25rem;
        }

        .mt-2 {
          margin-top: 0.5rem;
        }

        .font-bold {
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};

export default OrdersPanel;
