const express = require('express');
const { register, login, getProfile } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * POST /api/auth/register
 * Register a new user
 * Body: { name, email, password }
 */
router.post('/register', register);

/**
 * POST /api/auth/login
 * Login user and get JWT token
 * Body: { email, password }
 */
router.post('/login', login);

/**
 * GET /api/auth/me
 * Get current user profile (protected)
 * Header: Authorization: Bearer <token>
 */
router.get('/me', verifyToken, getProfile);

module.exports = router;
