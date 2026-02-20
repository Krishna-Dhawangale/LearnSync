const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    studyMinutes: {
      type: Number,
      required: true,
      min: [1, 'Study minutes must be at least 1'],
    },
    quizScore: {
      type: Number,
      min: [0, 'Quiz score cannot be negative'],
      max: [100, 'Quiz score cannot exceed 100'],
      default: null,
    },
    difficulty: {
      type: String,
      enum: {
        values: ['easy', 'medium', 'hard'],
        message: 'Difficulty must be easy, medium, or hard',
      },
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
studySessionSchema.index({ userId: 1, createdAt: -1 });
studySessionSchema.index({ userId: 1, subject: 1, topic: 1 });

module.exports = mongoose.model('StudySession', studySessionSchema);
