const express = require('express');
const analyticsController = require('../controllers/analyticsController');

const router = express.Router();

/**
 * GET /api/dashboard
 * Get aggregated analytics (totalStudyTime, studyTimePerSubject, dailyStudyTrend, averageQuizScore)
 * Query params: userId (required)
 */
router.get('/dashboard', analyticsController.getDashboard);

/**
 * GET /api/mastery
 * Get topic mastery scores
 * Query params: userId (required)
 */
router.get('/mastery', analyticsController.getMastery);

/**
 * GET /api/weak-topics
 * Get topics with low mastery (< 60) or low quiz scores (< 50)
 * Query params: userId (required)
 */
router.get('/weak-topics', analyticsController.getWeakTopics);

/**
 * GET /api/prediction
 * Get exam score prediction using linear regression
 * Query params: userId (required)
 */
router.get('/prediction', analyticsController.getPrediction);

module.exports = router;
