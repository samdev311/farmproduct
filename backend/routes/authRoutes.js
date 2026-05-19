const express = require('express');
const router = express.Router();
const { register, login, getMe, getAllUsers } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.post('/login', login);
router.post('/signup', register);

// Protected routes
router.get('/me', protect, getMe);

// Admin-only routes
router.post('/register', protect, authorize('Admin'), register);
router.get('/users', protect, authorize('Admin'), getAllUsers);

module.exports = router;
