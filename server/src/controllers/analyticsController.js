const StudySession = require('../models/StudySession');
const ApiError = require('../utils/ApiError');
const { getDateFromDaysAgo, formatDate, linearRegression, normalize } = require('../utils/calculations');

/**
 * Get aggregated analytics dashboard
 * GET /api/dashboard
 */
exports.getDashboard = async (req, res, next) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      throw new ApiError(400, 'userId query parameter is required');
    }

    // Aggregate total study time and sessions per subject
    const aggregation = await StudySession.aggregate([
      {
        $match: { userId },
      },
      {
        $group: {
          _id: null,
          totalStudyTime: { $sum: '$studyMinutes' },
          totalSessions: { $sum: 1 },
          avgQuizScore: { $avg: '$quizScore' },
        },
      },
    ]);

    const totalData = aggregation[0] || {
      totalStudyTime: 0,
      totalSessions: 0,
      avgQuizScore: 0,
    };

    // Study time per subject
    const subjectBreakdown = await StudySession.aggregate([
      {
        $match: { userId },
      },
      {
        $group: {
          _id: '$subject',
          totalMinutes: { $sum: '$studyMinutes' },
          sessionCount: { $sum: 1 },
          avgScore: { $avg: '$quizScore' },
        },
      },
      {
        $sort: { totalMinutes: -1 },
      },
    ]);

    // Daily study trend (last 7 days)
    const sevenDaysAgo = getDateFromDaysAgo(6);
    const dailyTrend = await StudySession.aggregate([
      {
        $match: {
          userId,
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          studyMinutes: { $sum: '$studyMinutes' },
          sessionCount: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    // Fill in missing days with 0 values
    const dailyTrendMap = {};
    for (let i = 6; i >= 0; i--) {
      const date = getDateFromDaysAgo(i);
      const dateStr = formatDate(date);
      dailyTrendMap[dateStr] = { studyMinutes: 0, sessionCount: 0 };
    }

    dailyTrend.forEach((day) => {
      dailyTrendMap[day._id] = {
        studyMinutes: day.studyMinutes,
        sessionCount: day.sessionCount,
      };
    });

    const dailyTrendFormatted = Object.entries(dailyTrendMap).map(([date, data]) => ({
      date,
      ...data,
    }));

    res.status(200).json({
      success: true,
      data: {
        totalStudyTime: totalData.totalStudyTime,
        totalSessions: totalData.totalSessions,
        averageQuizScore: Math.round(totalData.avgQuizScore || 0),
        studyTimePerSubject: subjectBreakdown,
        dailyStudyTrend: dailyTrendFormatted,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get topic mastery scores
 * GET /api/mastery
 *
 * Formula:
 * mastery = (0.5 * avgQuizScore) + (0.3 * normalizedStudyTime) + (0.2 * recencyFactor)
 */
exports.getMastery = async (req, res, next) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      throw new ApiError(400, 'userId query parameter is required');
    }

    // Get all sessions for the user
    const sessions = await StudySession.find({ userId }).sort({ createdAt: -1 });

    if (sessions.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    // Group by topic and calculate metrics
    const topicMetrics = {};

    sessions.forEach((session) => {
      const topic = session.topic;
      if (!topicMetrics[topic]) {
        topicMetrics[topic] = {
          topic,
          subject: session.subject,
          sessions: [],
        };
      }
      topicMetrics[topic].sessions.push(session);
    });

    // Find max study time for normalization
    const maxStudyTime = Math.max(
      ...Object.values(topicMetrics).map((t) =>
        t.sessions.reduce((sum, s) => sum + s.studyMinutes, 0)
      )
    );

    // Calculate mastery for each topic
    const masteryScores = Object.values(topicMetrics).map((topicData) => {
      const topicSessions = topicData.sessions;

      // Calculate average quiz score
      const quizScores = topicSessions
        .filter((s) => s.quizScore !== null && s.quizScore !== undefined)
        .map((s) => s.quizScore);
      const avgQuizScore = quizScores.length > 0 ? quizScores.reduce((a, b) => a + b) / quizScores.length : 0;

      // Calculate total study time
      const totalStudyTime = topicSessions.reduce((sum, s) => sum + s.studyMinutes, 0);
      const normalizedStudyTime = normalize(totalStudyTime, maxStudyTime || 1);

      // Calculate recency factor (more recent = higher)
      const now = new Date();
      const oldestSession = topicSessions[topicSessions.length - 1];
      const daysSinceStudy = Math.floor((now - oldestSession.createdAt) / (1000 * 60 * 60 * 24));
      const recencyFactor = Math.max(0, 1 - daysSinceStudy / 30); // Decay over 30 days

      // Calculate mastery
      const mastery = 0.5 * avgQuizScore + 0.3 * normalizedStudyTime * 100 + 0.2 * recencyFactor * 100;

      return {
        topic: topicData.topic,
        subject: topicData.subject,
        mastery: Math.round(mastery),
        avgQuizScore: Math.round(avgQuizScore),
        totalStudyTime,
        sessionCount: topicSessions.length,
        lastStudied: topicSessions[0].createdAt,
      };
    });

    // Sort by mastery descending
    masteryScores.sort((a, b) => b.mastery - a.mastery);

    res.status(200).json({
      success: true,
      data: masteryScores,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get weak topics (mastery < 60 OR avgQuizScore < 50)
 * GET /api/weak-topics
 */
exports.getWeakTopics = async (req, res, next) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      throw new ApiError(400, 'userId query parameter is required');
    }

    // Get mastery data
    const masteryResponse = await exports.getMastery(
      { query: { userId } },
      { status: () => ({}) },
      next
    );

    // Filter weak topics
    const weakTopics = masteryResponse.data
      .filter((topic) => topic.mastery < 60 || topic.avgQuizScore < 50)
      .sort((a, b) => a.mastery - b.mastery);

    res.status(200).json({
      success: true,
      count: weakTopics.length,
      data: weakTopics,
    });
  } catch (error) {
    // If there's an error in getMastery, handle it properly
    if (error.status === 400) {
      return next(error);
    }

    // Otherwise, get weak topics the correct way
    try {
      const sessions = await StudySession.find({ userId }).sort({ createdAt: -1 });

      if (sessions.length === 0) {
        return res.status(200).json({
          success: true,
          count: 0,
          data: [],
        });
      }

      // Group by topic
      const topicMetrics = {};
      sessions.forEach((session) => {
        const topic = session.topic;
        if (!topicMetrics[topic]) {
          topicMetrics[topic] = {
            topic,
            subject: session.subject,
            sessions: [],
          };
        }
        topicMetrics[topic].sessions.push(session);
      });

      // Find max study time for normalization
      const maxStudyTime = Math.max(
        ...Object.values(topicMetrics).map((t) =>
          t.sessions.reduce((sum, s) => sum + s.studyMinutes, 0)
        )
      );

      // Calculate mastery and filter weak topics
      const weakTopics = Object.values(topicMetrics)
        .map((topicData) => {
          const topicSessions = topicData.sessions;
          const quizScores = topicSessions
            .filter((s) => s.quizScore !== null && s.quizScore !== undefined)
            .map((s) => s.quizScore);
          const avgQuizScore = quizScores.length > 0 ? quizScores.reduce((a, b) => a + b) / quizScores.length : 0;

          const totalStudyTime = topicSessions.reduce((sum, s) => sum + s.studyMinutes, 0);
          const normalizedStudyTime = normalize(totalStudyTime, maxStudyTime || 1);

          const now = new Date();
          const oldestSession = topicSessions[topicSessions.length - 1];
          const daysSinceStudy = Math.floor((now - oldestSession.createdAt) / (1000 * 60 * 60 * 24));
          const recencyFactor = Math.max(0, 1 - daysSinceStudy / 30);

          const mastery = 0.5 * avgQuizScore + 0.3 * normalizedStudyTime * 100 + 0.2 * recencyFactor * 100;

          return {
            topic: topicData.topic,
            subject: topicData.subject,
            mastery: Math.round(mastery),
            avgQuizScore: Math.round(avgQuizScore),
            totalStudyTime,
            sessionCount: topicSessions.length,
            lastStudied: topicSessions[0].createdAt,
          };
        })
        .filter((topic) => topic.mastery < 60 || topic.avgQuizScore < 50)
        .sort((a, b) => a.mastery - b.mastery);

      res.status(200).json({
        success: true,
        count: weakTopics.length,
        data: weakTopics,
      });
    } catch (innerError) {
      next(innerError);
    }
  }
};

/**
 * Get exam score prediction
 * GET /api/prediction
 *
 * Uses simple linear regression with features:
 * - totalStudyMinutes
 * - avgQuizScore
 * - consistencyScore
 * - avgMastery
 */
exports.getPrediction = async (req, res, next) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      throw new ApiError(400, 'userId query parameter is required');
    }

    // Get all sessions
    const sessions = await StudySession.find({ userId });

    if (sessions.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          predictedExamScore: 0,
          confidence: 'low',
          reasoning: 'Insufficient data for prediction',
        },
      });
    }

    // Calculate features
    const totalStudyMinutes = sessions.reduce((sum, s) => sum + s.studyMinutes, 0);

    const quizScores = sessions
      .filter((s) => s.quizScore !== null && s.quizScore !== undefined)
      .map((s) => s.quizScore);
    const avgQuizScore = quizScores.length > 0 ? quizScores.reduce((a, b) => a + b) / quizScores.length : 0;

    // Calculate consistency score (how regular are study sessions)
    // Group by day and count
    const sessionsByDay = {};
    sessions.forEach((session) => {
      const dateStr = formatDate(session.createdAt);
      sessionsByDay[dateStr] = (sessionsByDay[dateStr] || 0) + 1;
    });

    const daysActive = Object.keys(sessionsByDay).length;
    const totalDays = Math.ceil((Date.now() - sessions[sessions.length - 1].createdAt) / (1000 * 60 * 60 * 24)) + 1;
    const consistencyScore = (daysActive / Math.max(totalDays, 1)) * 100;

    // Calculate average mastery
    const topicMetrics = {};
    sessions.forEach((session) => {
      const topic = session.topic;
      if (!topicMetrics[topic]) {
        topicMetrics[topic] = [];
      }
      topicMetrics[topic].push(session);
    });

    const masteryScores = Object.values(topicMetrics).map((topicSessions) => {
      const quizScores = topicSessions
        .filter((s) => s.quizScore !== null && s.quizScore !== undefined)
        .map((s) => s.quizScore);
      const avgScore = quizScores.length > 0 ? quizScores.reduce((a, b) => a + b) / quizScores.length : 0;

      const totalTime = topicSessions.reduce((sum, s) => sum + s.studyMinutes, 0);
      const normalizedTime = normalize(totalTime, totalStudyMinutes);

      const now = new Date();
      const oldestSession = topicSessions[topicSessions.length - 1];
      const daysSinceStudy = Math.floor((now - oldestSession.createdAt) / (1000 * 60 * 60 * 24));
      const recencyFactor = Math.max(0, 1 - daysSinceStudy / 30);

      return 0.5 * avgScore + 0.3 * normalizedTime * 100 + 0.2 * recencyFactor * 100;
    });

    const avgMastery = masteryScores.length > 0 ? masteryScores.reduce((a, b) => a + b) / masteryScores.length : 0;

    // Linear regression prediction
    // Features: [totalStudyMinutes (normalized), avgQuizScore, consistencyScore, avgMastery]
    const normalizedStudyMinutes = normalize(totalStudyMinutes, 1000); // Normalize to 1000 minutes
    const features = [
      normalizedStudyMinutes * 100, // Scale 0-100
      avgQuizScore, // Already 0-100
      consistencyScore, // Already 0-100
      avgMastery, // Already 0-100
    ];

    // Pre-trained weights (tuned for learning scenario)
    const weights = [0.15, 0.35, 0.25, 0.25];
    const intercept = 20; // Base score

    const predictedScore = linearRegression(features, weights, intercept);

    // Determine confidence level
    let confidence = 'low';
    if (sessions.length >= 20 && quizScores.length >= 5 && totalStudyMinutes > 500) {
      confidence = 'high';
    } else if (sessions.length >= 10 && quizScores.length >= 3 && totalStudyMinutes > 200) {
      confidence = 'medium';
    }

    res.status(200).json({
      success: true,
      data: {
        predictedExamScore: Math.round(predictedScore),
        confidence,
        features: {
          totalStudyMinutes,
          avgQuizScore: Math.round(avgQuizScore),
          consistencyScore: Math.round(consistencyScore),
          avgMastery: Math.round(avgMastery),
        },
        sessionCount: sessions.length,
        quizAttempts: quizScores.length,
      },
    });
  } catch (error) {
    next(error);
  }
};
