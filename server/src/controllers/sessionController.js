const StudySession = require('../models/StudySession');
const ApiError = require('../utils/ApiError');

/**
 * Save a new study session
 * POST /api/sessions
 */
exports.createSession = async (req, res, next) => {
  try {
    const { userId, subject, topic, studyMinutes, quizScore, difficulty } = req.body;

    // Validate required fields
    if (!userId || !subject || !topic || !studyMinutes || !difficulty) {
      throw new ApiError(400, 'Missing required fields: userId, subject, topic, studyMinutes, difficulty');
    }

    // Validate studyMinutes
    if (studyMinutes < 1) {
      throw new ApiError(400, 'Study minutes must be at least 1');
    }

    // Validate difficulty
    if (!['easy', 'medium', 'hard'].includes(difficulty)) {
      throw new ApiError(400, 'Difficulty must be one of: easy, medium, hard');
    }

    // Validate quizScore if provided
    if (quizScore !== undefined && quizScore !== null) {
      if (quizScore < 0 || quizScore > 100) {
        throw new ApiError(400, 'Quiz score must be between 0 and 100');
      }
    }

    // Create new session
    const session = new StudySession({
      userId,
      subject,
      topic,
      studyMinutes,
      quizScore: quizScore || null,
      difficulty,
    });

    // Save to database
    const savedSession = await session.save();

    res.status(201).json({
      success: true,
      message: 'Study session saved successfully',
      data: savedSession,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all sessions for a user (for development/testing)
 * GET /api/sessions/:userId
 */
exports.getUserSessions = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      throw new ApiError(400, 'userId is required');
    }

    const sessions = await StudySession.find({ userId })
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};
