const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId },
  selectedAnswer: { type: Number }, // index of selected option
  isCorrect: { type: Boolean },
  points: { type: Number, default: 0 },
});

const quizAttemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  moduleId: { type: mongoose.Schema.Types.ObjectId },
  answers: [answerSchema],
  score: { type: Number, default: 0 }, // percentage
  totalPoints: { type: Number, default: 0 },
  earnedPoints: { type: Number, default: 0 },
  passed: { type: Boolean, default: false },
  timeTaken: { type: Number, default: 0 }, // minutes
  attemptNumber: { type: Number, default: 1 },
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
