const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Protected view routes (accessible by Admin and Staff)
router.get('/', protect, getProducts);
router.get('/:id', protect, getProductById);

// Admin-only management routes
router.post('/', protect, authorize('Admin'), upload.single('image'), createProduct);
router.put('/:id', protect, authorize('Admin'), upload.single('image'), updateProduct);
router.delete('/:id', protect, authorize('Admin'), deleteProduct);

module.exports = router;
