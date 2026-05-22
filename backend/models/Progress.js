const mongoose = require('mongoose');

// ─── Lesson Progress Sub-Schema ───────────────────────────────────────────────
const lessonProgressSchema = new mongoose.Schema(
  {
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    timeSpent: {
      type: Number,
      default: 0, // seconds
    },
  },
  { _id: false }
);

// ─── Module Progress Sub-Schema ───────────────────────────────────────────────
const moduleProgressSchema = new mongoose.Schema(
  {
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    isUnlocked: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    lessons: [lessonProgressSchema],
    quizPassed: {
      type: Boolean,
      default: false,
    },
    quizScore: {
      type: Number,
      default: null,
    },
  },
  { _id: false }
);

// ─── Quiz Attempt Sub-Schema ─────────────────────────────────────────────────
const quizAttemptSchema = new mongoose.Schema(
  {
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    score: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
      required: true,
    },
    passed: {
      type: Boolean,
      required: true,
    },
    answers: [
      {
        questionId: mongoose.Schema.Types.ObjectId,
        selectedOption: Number,
        isCorrect: Boolean,
        _id: false,
      },
    ],
    attemptedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

// ─── Progress Schema ──────────────────────────────────────────────────────────
const progressSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
    lastAccessedAt: {
      type: Date,
      default: Date.now,
    },
    lastAccessedLesson: {
      moduleId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null,
      },
      lessonId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null,
      },
    },
    overallProgress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    completedLessons: {
      type: Number,
      default: 0,
    },
    totalTimeSpent: {
      type: Number,
      default: 0, // seconds
    },
    isCourseCompleted: {
      type: Boolean,
      default: false,
    },
    courseCompletedAt: {
      type: Date,
      default: null,
    },
    modules: [moduleProgressSchema],
    quizAttempts: [quizAttemptSchema],
  },
  {
    timestamps: true,
  }
);

// Unique index: one progress doc per student per course
progressSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
