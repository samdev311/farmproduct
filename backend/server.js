const express = require('express');
const cors = require('cors');
const path = require('path');
const { initializeDatabase } = require('./config/db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded files (product images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes mapping
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/deliveries', require('./routes/deliveryRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// Fallback home endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Twihaze Mu Biribwa Cooperative Farm Management API!' });
});

// Initialize database then start server
initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Uploaded static assets served at http://localhost:${PORT}/uploads/`);
    });
  })
  .catch(err => {
    console.error('Failed to start server due to database issue:', err.message);

    // In order to let development continue even if MySQL is completely down,
    // we start the server anyway so the frontend can still launch and run.
    app.listen(PORT, () => {
      console.log(`Server started in BACKUP mode on port ${PORT} (Database offline)`);
    });
  });
