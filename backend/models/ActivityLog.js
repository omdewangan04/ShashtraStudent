const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      default: null,
    },
    action: {
      type: String,
      enum: [
        'lesson_completed',
        'module_completed',
        'course_completed',
        'quiz_submitted',
        'quiz_passed',
        'quiz_failed',
        'course_enrolled',
        'login',
        'logout',
      ],
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for analytics queries
activityLogSchema.index({ studentId: 1, date: -1 });
activityLogSchema.index({ courseId: 1, action: 1 });
activityLogSchema.index({ date: 1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
