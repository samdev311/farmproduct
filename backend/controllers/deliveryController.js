const { getPool } = require('../config/db');

// @desc    Get all deliveries
// @route   GET /api/deliveries
// @access  Private
const getDeliveries = async (req, res) => {
  const { status } = req.query; // 'Pending', 'In Transit', 'Delivered', 'Failed'

  try {
    const db = getPool();
    let query = `
      SELECT d.*, o.total_amount, o.order_date, c.name AS customer_name, c.phone AS customer_phone
      FROM deliveries d
      JOIN orders o ON d.order_id = o.id
      JOIN customers c ON o.customer_id = c.id
    `;
    let queryParams = [];

    if (status) {
      query += ' WHERE d.status = ?';
      queryParams.push(status);
    }

    query += ' ORDER BY d.created_at DESC';

    const [deliveries] = await db.query(query, queryParams);
    return res.json({ success: true, count: deliveries.length, deliveries });
  } catch (error) {
    console.error('getDeliveries error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching deliveries' });
  }
};

// @desc    Get single delivery tracking
// @route   GET /api/deliveries/:id
// @access  Private
const getDeliveryById = async (req, res) => {
  const { id } = req.params;

  try {
    const db = getPool();
    const [deliveries] = await db.query(`
      SELECT d.*, o.total_amount, o.order_date, o.status AS order_status, c.name AS customer_name, c.phone AS customer_phone
      FROM deliveries d
      JOIN orders o ON d.order_id = o.id
      JOIN customers c ON o.customer_id = c.id
      WHERE d.id = ?
    `, [id]);

    if (deliveries.length === 0) {
      return res.status(404).json({ success: false, message: 'Delivery record not found' });
    }

    return res.json({ success: true, delivery: deliveries[0] });
  } catch (error) {
    console.error('getDeliveryById error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching delivery' });
  }
};

// @desc    Update delivery status & details
// @route   PUT /api/deliveries/:id
// @access  Private
const updateDelivery = async (req, res) => {
  const { id } = req.params;
  const { status, driver_name, driver_phone, destination_address, delivery_date } = req.body;

  try {
    const db = getPool();
    
    // Check if delivery exists
    const [deliveries] = await db.query('SELECT * FROM deliveries WHERE id = ?', [id]);
    if (deliveries.length === 0) {
      return res.status(404).json({ success: false, message: 'Delivery record not found' });
    }

    const currentDelivery = deliveries[0];

    const updatedStatus = status || currentDelivery.status;
    const updatedDriverName = driver_name !== undefined ? driver_name : currentDelivery.driver_name;
    const updatedDriverPhone = driver_phone !== undefined ? driver_phone : currentDelivery.driver_phone;
    const updatedAddress = destination_address !== undefined ? destination_address : currentDelivery.destination_address;

    // Automatically set delivery_date when marked as Delivered
    let updatedDeliveryDate = currentDelivery.delivery_date;
    if (status === 'Delivered' && currentDelivery.status !== 'Delivered') {
      updatedDeliveryDate = new Date(); // Right now
    } else if (delivery_date) {
      updatedDeliveryDate = new Date(delivery_date);
    }

    await db.query(
      `UPDATE deliveries 
       SET status = ?, driver_name = ?, driver_phone = ?, destination_address = ?, delivery_date = ? 
       WHERE id = ?`,
      [updatedStatus, updatedDriverName, updatedDriverPhone, updatedAddress, updatedDeliveryDate, id]
    );

    // If marked as delivered, also optionally update order status to 'Delivered' (or we can keep it as Paid)
    // For this flow, let's keep it simple.

    return res.json({
      success: true,
      message: 'Delivery tracking updated successfully',
      delivery: {
        id: parseInt(id),
        order_id: currentDelivery.order_id,
        status: updatedStatus,
        driver_name: updatedDriverName,
        driver_phone: updatedDriverPhone,
        destination_address: updatedAddress,
        delivery_date: updatedDeliveryDate
      }
    });
  } catch (error) {
    console.error('updateDelivery error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating delivery' });
  }
};

module.exports = {
  getDeliveries,
  getDeliveryById,
  updateDelivery
};
