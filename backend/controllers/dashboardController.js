const { getPool } = require('../config/db');

// @desc    Get dashboard summary statistics
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    const db = getPool();

    // 1. Calculate Total Sales (Sum of total_amount from orders with status 'Paid' or 'Pending')
    // Wait, let's count 'Paid' and 'Pending' orders except 'Cancelled' to represent total sales
    const [salesResult] = await db.query(`
      SELECT SUM(total_amount) AS totalSales 
      FROM orders 
      WHERE status != 'Cancelled'
    `);
    const totalSales = parseFloat(salesResult[0].totalSales || 0);

    // 2. Available Products (Sum of stock_quantity across all products)
    const [productsResult] = await db.query(`
      SELECT SUM(stock_quantity) AS totalStock, COUNT(*) AS uniqueCount 
      FROM products
    `);
    const totalStock = parseInt(productsResult[0].totalStock || 0);
    const uniqueProducts = parseInt(productsResult[0].uniqueCount || 0);

    // 3. Pending Deliveries (Count of deliveries with 'Pending' status)
    const [deliveriesResult] = await db.query(`
      SELECT COUNT(*) AS pendingDeliveries 
      FROM deliveries 
      WHERE status = 'Pending'
    `);
    const pendingDeliveries = parseInt(deliveriesResult[0].pendingDeliveries || 0);

    // 4. Counts of other key models
    const [customersResult] = await db.query('SELECT COUNT(*) AS customerCount FROM customers');
    const customerCount = parseInt(customersResult[0].customerCount || 0);

    const [ordersResult] = await db.query('SELECT COUNT(*) AS orderCount FROM orders');
    const orderCount = parseInt(ordersResult[0].orderCount || 0);

    // 5. Recent orders list
    const [recentOrders] = await db.query(`
      SELECT o.*, c.name AS customer_name 
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      ORDER BY o.order_date DESC
      LIMIT 5
    `);

    // 6. Monthly sales report data (grouped by month for the last 6 months)
    const [monthlySales] = await db.query(`
      SELECT 
        DATE_FORMAT(order_date, '%b %Y') AS month,
        SUM(total_amount) AS sales,
        COUNT(*) AS orders
      FROM orders
      WHERE status != 'Cancelled'
      GROUP BY DATE_FORMAT(order_date, '%b %Y'), YEAR(order_date), MONTH(order_date)
      ORDER BY YEAR(order_date) ASC, MONTH(order_date) ASC
      LIMIT 6
    `);

    return res.json({
      success: true,
      stats: {
        totalSales,
        totalStock,
        uniqueProducts,
        pendingDeliveries,
        customerCount,
        orderCount
      },
      recentOrders,
      monthlySales
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching dashboard stats' });
  }
};

module.exports = {
  getDashboardStats
};
