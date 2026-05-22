const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const sendResponse = require('../utils/sendResponse');
const validateObjectId = require('../utils/objectIdValidator');

// ─── POST /api/quizzes ────────────────────────────────────────────────────────
exports.createQuiz = asyncHandler(async (req, res, next) => {
  const { title, courseId, moduleId, questions, passingScore, timeLimit, maxAttempts } = req.body;

  validateObjectId(courseId, 'Course ID');

  const quiz = await Quiz.create({
    title,
    courseId,
    moduleId: moduleId || null,
    questions,
    passingScore: passingScore || 60,
    timeLimit: timeLimit || 0,
    maxAttempts: maxAttempts || 3,
    createdBy: req.user._id,
  });

  // If moduleId given, attach quiz to the module
  if (moduleId) {
    validateObjectId(moduleId, 'Module ID');
    const Course = require('../models/Course');
    const course = await Course.findById(courseId);
    if (course) {
      const mod = course.modules.id(moduleId);
      if (mod) {
        mod.quizId = quiz._id;
        await course.save();
      }
    }
  }

  sendResponse(res, 201, 'Quiz created successfully', { quiz });
});

// ─── GET /api/quizzes/:id ─────────────────────────────────────────────────────
exports.getQuiz = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Quiz ID');

  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return next(new AppError('Quiz not found.', 404));

  // Students see questions without correctAnswer
  if (req.user.role === 'student') {
    const sanitized = quiz.toObject();
    sanitized.questions = sanitized.questions.map(({ correctAnswer, explanation, ...q }) => q);
    return sendResponse(res, 200, 'Quiz fetched', { quiz: sanitized });
  }

  sendResponse(res, 200, 'Quiz fetched', { quiz });
});

// ─── PUT /api/quizzes/:id ─────────────────────────────────────────────────────
exports.updateQuiz = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Quiz ID');

  const allowed = ['title', 'questions', 'passingScore', 'timeLimit', 'maxAttempts', 'isActive'];
  const update = {};
  allowed.forEach((f) => { if (req.body[f] !== undefined) update[f] = req.body[f]; });

  const quiz = await Quiz.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });
  if (!quiz) return next(new AppError('Quiz not found.', 404));

  sendResponse(res, 200, 'Quiz updated', { quiz });
});

// ─── DELETE /api/quizzes/:id ──────────────────────────────────────────────────
exports.deleteQuiz = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Quiz ID');

  const quiz = await Quiz.findByIdAndDelete(req.params.id);
  if (!quiz) return next(new AppError('Quiz not found.', 404));

  sendResponse(res, 200, 'Quiz deleted', null);
});

// ─── POST /api/quizzes/:id/submit ────────────────────────────────────────────
exports.submitQuiz = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Quiz ID');

  const quiz = await Quiz.findById(req.params.id);
  if (!quiz || !quiz.isActive) return next(new AppError('Quiz not found or inactive.', 404));

  const { answers, courseId, moduleId } = req.body;
  if (!courseId) return next(new AppError('courseId is required.', 400));
  validateObjectId(courseId, 'Course ID');

  // Check attempt count
  const progress = await Progress.findOne({ studentId: req.user._id, courseId });
  if (!progress) return next(new AppError('You are not enrolled in this course.', 403));

  const previousAttempts = progress.quizAttempts.filter(
    (a) => a.quizId.toString() === req.params.id
  );
  if (previousAttempts.length >= quiz.maxAttempts) {
    return next(new AppError(`Maximum attempts (${quiz.maxAttempts}) reached for this quiz.`, 400));
  }

  // ─── Auto-evaluate ────────────────────────────────────────────────────────
  let totalMarks = 0;
  let earnedMarks = 0;
  const evaluatedAnswers = [];

  quiz.questions.forEach((question) => {
    totalMarks += question.marks || 1;
    const userAnswer = answers.find(
      (a) => a.questionId && a.questionId.toString() === question._id.toString()
    );
    const selectedOption = userAnswer ? userAnswer.selectedOption : -1;
    const isCorrect = selectedOption === question.correctAnswer;
    if (isCorrect) earnedMarks += question.marks || 1;
    evaluatedAnswers.push({
      questionId: question._id,
      selectedOption,
      isCorrect,
    });
  });

  const percentage = totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 100) : 0;
  const passed = percentage >= quiz.passingScore;

  // Save attempt
  progress.quizAttempts.push({
    quizId: quiz._id,
    moduleId: moduleId || null,
    score: earnedMarks,
    percentage,
    passed,
    answers: evaluatedAnswers,
  });

  // Update module quiz status
  if (moduleId) {
    const modProgress = progress.modules.find(
      (m) => m.moduleId.toString() === moduleId.toString()
    );
    if (modProgress) {
      modProgress.quizPassed = passed;
      modProgress.quizScore = percentage;

      // Unlock next module if passed
      if (passed) {
        const Course = require('../models/Course');
        const course = await Course.findById(courseId);
        if (course) {
          const currentModuleIndex = course.modules.findIndex(
            (m) => m._id.toString() === moduleId.toString()
          );
          const nextCourseModule = course.modules[currentModuleIndex + 1];
          if (nextCourseModule) {
            const nextModProgress = progress.modules.find(
              (m) => m.moduleId.toString() === nextCourseModule._id.toString()
            );
            if (nextModProgress && !nextModProgress.isUnlocked) {
              nextModProgress.isUnlocked = true;
            }
          }
        }
      }
    }
  }

  await progress.save();

  await ActivityLog.create({
    studentId: req.user._id,
    courseId,
    quizId: quiz._id,
    action: passed ? 'quiz_passed' : 'quiz_failed',
    metadata: { score: earnedMarks, percentage, totalMarks },
  });

  sendResponse(res, 200, passed ? 'Quiz passed! 🎉' : 'Quiz failed. Try again.', {
    passed,
    score: earnedMarks,
    totalMarks,
    percentage,
    passingScore: quiz.passingScore,
    evaluatedAnswers,
  });
});

// ─── GET /api/quizzes/course/:courseId ────────────────────────────────────────
exports.getQuizzesByCourse = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.courseId, 'Course ID');
  const quizzes = await Quiz.find({ courseId: req.params.courseId });
  sendResponse(res, 200, 'Quizzes fetched', { quizzes });
});
