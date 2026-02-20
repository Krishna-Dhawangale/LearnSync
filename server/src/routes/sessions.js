const express = require('express');
const sessionController = require('../controllers/sessionController');

const router = express.Router();

/**
 * POST /api/sessions
 * Save a study session
 */
router.post('/', sessionController.createSession);

/**
 * GET /api/sessions/:userId
 * Get all sessions for a user (for development/testing)
 */
router.get('/:userId', sessionController.getUserSessions);

module.exports = router;
