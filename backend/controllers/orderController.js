const { getPool } = require('../config/db');

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res) => {
  try {
    const db = getPool();
    // Fetch orders with customer names and users
    const [orders] = await db.query(`
      SELECT o.*, c.name AS customer_name, c.phone AS customer_phone, u.username AS recorder_name
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN users u ON o.user_id = u.id
      ORDER BY o.order_date DESC
    `);

    return res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    console.error('getOrders error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching orders' });
  }
};

// @desc    Get single order details (Invoice format)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  const { id } = req.params;

  try {
    const db = getPool();
    
    // Fetch order header
    const [orders] = await db.query(`
      SELECT o.*, c.name AS customer_name, c.phone AS customer_phone, c.email AS customer_email, c.address AS customer_address, u.username AS recorder_name
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `, [id]);

    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = orders[0];

    // Fetch order items
    const [items] = await db.query(`
      SELECT oi.*, p.name AS product_name
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [id]);

    // Fetch delivery if exists
    const [deliveries] = await db.query(`
      SELECT * FROM deliveries WHERE order_id = ?
    `, [id]);

    const delivery = deliveries.length > 0 ? deliveries[0] : null;

    return res.json({
      success: true,
      order: {
        ...order,
        items,
        delivery
      }
    });
  } catch (error) {
    console.error('getOrderById error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching order details' });
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  const { customer_id, items, create_delivery, driver_name, driver_phone, destination_address } = req.body;
  const user_id = req.user.id; // Recorded by logged-in user

  if (!customer_id || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Please provide customer ID and at least one order item' });
  }

  const db = getPool();
  const conn = await db.getConnection();

  try {
    // Start transaction to ensure atomicity
    await conn.beginTransaction();

    let totalAmount = 0;
    const validatedItems = [];

    // 1. Validate items and stock, calculate total amount and subtotals
    for (const item of items) {
      const { product_id, quantity } = item;

      if (!product_id || !quantity || quantity <= 0) {
        throw new Error('Invalid item parameters');
      }

      // Fetch product price and stock
      const [products] = await conn.query('SELECT price, stock_quantity, name FROM products WHERE id = ?', [product_id]);
      if (products.length === 0) {
        throw new Error(`Product ID ${product_id} not found`);
      }

      const product = products[0];
      if (product.stock_quantity < quantity) {
        throw new Error(`Insufficient stock for product "${product.name}". Available: ${product.stock_quantity}, requested: ${quantity}`);
      }

      const unitPrice = parseFloat(product.price);
      const subtotal = unitPrice * parseInt(quantity);
      totalAmount += subtotal;

      validatedItems.push({
        product_id,
        quantity: parseInt(quantity),
        unit_price: unitPrice,
        subtotal,
        new_stock: product.stock_quantity - quantity
      });
    }

    // 2. Insert order header
    const [orderResult] = await conn.query(
      'INSERT INTO orders (customer_id, user_id, total_amount, status) VALUES (?, ?, ?, ?)',
      [customer_id, user_id, totalAmount, 'Pending']
    );

    const orderId = orderResult.insertId;

    // 3. Insert order items & Update product stocks
    for (const item of validatedItems) {
      // Insert item
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.unit_price, item.subtotal]
      );

      // Deduct stock
      await conn.query(
        'UPDATE products SET stock_quantity = ? WHERE id = ?',
        [item.new_stock, item.product_id]
      );
    }

    // 4. Create delivery tracking if requested
    if (create_delivery) {
      const address = destination_address || 'Customer Registered Address';
      await conn.query(
        'INSERT INTO deliveries (order_id, status, driver_name, driver_phone, destination_address) VALUES (?, ?, ?, ?, ?)',
        [orderId, 'Pending', driver_name || '', driver_phone || '', address]
      );
    }

    // Commit transaction
    await conn.commit();

    return res.status(201).json({
      success: true,
      message: 'Order created successfully',
      orderId,
      total_amount: totalAmount
    });
  } catch (error) {
    // Rollback if any error occurs
    await conn.rollback();
    console.error('createOrder transaction failed:', error.message);
    return res.status(400).json({ success: false, message: error.message || 'Server error creating order' });
  } finally {
    conn.release();
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'Pending', 'Paid', 'Cancelled'

  if (!status) {
    return res.status(400).json({ success: false, message: 'Please provide status' });
  }

  try {
    const db = getPool();
    
    // Check if order exists
    const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    return res.json({ success: true, message: 'Order status updated successfully' });
  } catch (error) {
    console.error('updateOrderStatus error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating status' });
  }
};

module.exports = {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus
};
