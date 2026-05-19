const express = require('express');
const router = express.Router();
const { getCustomers, getCustomerById, createCustomer, updateCustomer, deleteCustomer } = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/auth');

// Protected routes for viewing and editing customers
router.get('/', protect, getCustomers);
router.get('/:id', protect, getCustomerById);
router.post('/', protect, createCustomer);
router.put('/:id', protect, updateCustomer);

// Admin-only route for deleting customers
router.delete('/:id', protect, authorize('Admin'), deleteCustomer);

module.exports = router;
