const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: {
    type: String,
    enum: ['login', 'logout', 'lesson_view', 'lesson_complete', 'quiz_attempt', 'quiz_pass', 'quiz_fail', 'course_enroll', 'course_complete', 'pdf_download'],
    required: true,
  },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  moduleId: { type: mongoose.Schema.Types.ObjectId },
  lessonId: { type: mongoose.Schema.Types.ObjectId },
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  date: { type: Date, default: Date.now },
}, { timestamps: true });

activityLogSchema.index({ userId: 1, date: -1 });
activityLogSchema.index({ date: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
