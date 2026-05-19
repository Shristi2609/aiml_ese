const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

/**
 * Auth Routes
 * POST /api/auth/register  — Register a new user
 * POST /api/auth/login     — Login and get JWT
 * GET  /api/auth/me        — Get current user profile (protected)
 */
router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

module.exports = router;
