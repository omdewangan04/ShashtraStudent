const mongoose = require('mongoose');

const lessonProgressSchema = new mongoose.Schema({
  lessonId: { type: mongoose.Schema.Types.ObjectId, required: true },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  timeSpent: { type: Number, default: 0 }, // minutes
});

const moduleProgressSchema = new mongoose.Schema({
  moduleId: { type: mongoose.Schema.Types.ObjectId, required: true },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  quizPassed: { type: Boolean, default: false },
  quizScore: { type: Number, default: 0 },
  lessons: [lessonProgressSchema],
  isUnlocked: { type: Boolean, default: false },
});

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  modules: [moduleProgressSchema],
  overallProgress: { type: Number, default: 0 }, // percentage (lessons only)
  completedLessons: { type: Number, default: 0 },
  totalLessons: { type: Number, default: 0 },
  totalTimeSpent: { type: Number, default: 0 }, // minutes
  allLessonsCompleted: { type: Boolean, default: false }, // true when all lessons done
  isCompleted: { type: Boolean, default: false }, // true only after quiz pass (if applicable)
  completedAt: { type: Date },
  lastAccessedAt: { type: Date, default: Date.now },
  lastLessonId: { type: mongoose.Schema.Types.ObjectId },
}, { timestamps: true });

progressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
