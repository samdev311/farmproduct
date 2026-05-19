const express = require('express');
const router = express.Router();
const { getDeliveries, getDeliveryById, updateDelivery } = require('../controllers/deliveryController');
const { protect } = require('../middleware/auth');

// All delivery routes are protected
router.get('/', protect, getDeliveries);
router.get('/:id', protect, getDeliveryById);
router.put('/:id', protect, updateDelivery);

module.exports = router;
