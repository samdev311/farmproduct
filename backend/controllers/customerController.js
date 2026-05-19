const { getPool } = require('../config/db');

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private
const getCustomers = async (req, res) => {
  const { search } = req.query;

  try {
    const db = getPool();
    let query = 'SELECT * FROM customers';
    let queryParams = [];

    if (search) {
      query += ' WHERE name LIKE ? OR phone LIKE ? OR email LIKE ? OR address LIKE ?';
      const searchParam = `%${search}%`;
      queryParams.push(searchParam, searchParam, searchParam, searchParam);
    }

    query += ' ORDER BY created_at DESC';

    const [customers] = await db.query(query, queryParams);
    return res.json({ success: true, count: customers.length, customers });
  } catch (error) {
    console.error('getCustomers error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching customers' });
  }
};

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
const getCustomerById = async (req, res) => {
  const { id } = req.params;

  try {
    const db = getPool();
    const [customers] = await db.query('SELECT * FROM customers WHERE id = ?', [id]);
    
    if (customers.length === 0) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    return res.json({ success: true, customer: customers[0] });
  } catch (error) {
    console.error('getCustomerById error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching customer' });
  }
};

// @desc    Create customer
// @route   POST /api/customers
// @access  Private
const createCustomer = async (req, res) => {
  const { name, phone, email, address } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ success: false, message: 'Please provide customer name and phone number' });
  }

  try {
    const db = getPool();
    const [result] = await db.query(
      'INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)',
      [name, phone, email || '', address || '']
    );

    return res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      customer: {
        id: result.insertId,
        name,
        phone,
        email,
        address
      }
    });
  } catch (error) {
    console.error('createCustomer error:', error);
    return res.status(500).json({ success: false, message: 'Server error creating customer' });
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
const updateCustomer = async (req, res) => {
  const { id } = req.params;
  const { name, phone, email, address } = req.body;

  try {
    const db = getPool();
    
    // Check if customer exists
    const [customers] = await db.query('SELECT * FROM customers WHERE id = ?', [id]);
    if (customers.length === 0) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const currentCustomer = customers[0];

    const updatedName = name || currentCustomer.name;
    const updatedPhone = phone || currentCustomer.phone;
    const updatedEmail = email !== undefined ? email : currentCustomer.email;
    const updatedAddress = address !== undefined ? address : currentCustomer.address;

    await db.query(
      'UPDATE customers SET name = ?, phone = ?, email = ?, address = ? WHERE id = ?',
      [updatedName, updatedPhone, updatedEmail, updatedAddress, id]
    );

    return res.json({
      success: true,
      message: 'Customer updated successfully',
      customer: {
        id: parseInt(id),
        name: updatedName,
        phone: updatedPhone,
        email: updatedEmail,
        address: updatedAddress
      }
    });
  } catch (error) {
    console.error('updateCustomer error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating customer' });
  }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private/Admin
const deleteCustomer = async (req, res) => {
  const { id } = req.params;

  try {
    const db = getPool();
    
    // Check if customer exists
    const [customers] = await db.query('SELECT * FROM customers WHERE id = ?', [id]);
    if (customers.length === 0) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    await db.query('DELETE FROM customers WHERE id = ?', [id]);
    return res.json({ success: true, message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('deleteCustomer error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting customer' });
  }
};

module.exports = {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer
};
