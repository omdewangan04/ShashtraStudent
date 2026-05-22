const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const ActivityLog = require('../models/ActivityLog');

// @desc Get quiz for a module
// @route GET /api/quizzes/:id
const getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
    // Remove correct answers for students
    if (req.user.role === 'student') {
      const safeQuiz = quiz.toObject();
      safeQuiz.questions = safeQuiz.questions.map(q => {
        const { correctAnswer, explanation, ...safe } = q;
        return safe;
      });
      return res.json({ success: true, quiz: safeQuiz });
    }
    res.json({ success: true, quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Submit quiz attempt
// @route POST /api/quizzes/:id/submit
const submitQuiz = async (req, res) => {
  try {
    const { answers, timeTaken, courseId, moduleId } = req.body;
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });

    // Validate answers array
    if (!Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'Answers must be an array' });
    }

    // Count attempts
    const attemptCount = await QuizAttempt.countDocuments({ userId: req.user._id, quizId: quiz._id });
    if (attemptCount >= quiz.maxAttempts) {
      return res.status(400).json({
        success: false,
        message: `Maximum ${quiz.maxAttempts} attempts reached. Please contact your instructor.`,
      });
    }

    let earnedPoints = 0;
    let totalPoints = 0;

    const gradedAnswers = quiz.questions.map((q, idx) => {
      // answers[idx] can be either a plain number (index) or an object {questionId, selectedOption}
      let selected;
      if (typeof answers[idx] === 'number') {
        selected = answers[idx];
      } else if (answers[idx] && typeof answers[idx] === 'object') {
        selected = answers[idx].selectedOption ?? answers[idx].selectedAnswer ?? null;
      } else {
        selected = null;
      }

      const isCorrect = selected !== null && selected === q.correctAnswer;
      totalPoints += q.points;
      if (isCorrect) earnedPoints += q.points;

      return {
        questionId: q._id,
        selectedAnswer: selected,
        isCorrect,
        points: isCorrect ? q.points : 0,
      };
    });

    const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const passed = score >= quiz.passingScore;

    const attempt = await QuizAttempt.create({
      userId: req.user._id,
      quizId: quiz._id,
      courseId,
      moduleId,
      answers: gradedAnswers,
      score,
      totalPoints,
      earnedPoints,
      passed,
      timeTaken,
      attemptNumber: attemptCount + 1,
    });

    // If passed, update progress: mark module complete, unlock next, check course completion
    if (passed && courseId && moduleId) {
      let progress = await Progress.findOne({ userId: req.user._id, courseId });
      if (progress) {
        const course = await Course.findById(courseId);
        const modIndex = progress.modules.findIndex(m => m.moduleId.toString() === moduleId);

        if (modIndex !== -1) {
          progress.modules[modIndex].quizPassed = true;
          progress.modules[modIndex].completed = true;
          progress.modules[modIndex].completedAt = new Date();
          progress.modules[modIndex].quizScore = score;

          // Unlock next module if exists
          if (modIndex < progress.modules.length - 1) {
            progress.modules[modIndex + 1].isUnlocked = true;
          }
        }

        // Check if ALL modules are now complete (lessons done + quiz passed where applicable)
        if (course) {
          const allModulesComplete = progress.modules.every((m, i) => {
            const cm = course.modules[i];
            if (!cm) return false;
            const allLessonsDone = m.lessons.every(l => l.completed);
            if (cm.quizId) return allLessonsDone && m.quizPassed;
            return allLessonsDone;
          });

          if (allModulesComplete) {
            progress.isCompleted = true;
            progress.completedAt = progress.completedAt || new Date();
            await ActivityLog.create({
              userId: req.user._id,
              action: 'course_complete',
              courseId,
              metadata: { score },
            });
          }
        }

        await progress.save();
      }
    }

    await ActivityLog.create({
      userId: req.user._id,
      action: passed ? 'quiz_pass' : 'quiz_fail',
      courseId,
      moduleId,
      quizId: quiz._id,
      metadata: { score },
    });

    // Build evaluated answers with question text for review
    const evaluatedAnswers = quiz.questions.map((q, idx) => ({
      questionId: q._id.toString(),
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      selectedAnswer: gradedAnswers[idx].selectedAnswer,
      selectedOption: gradedAnswers[idx].selectedAnswer,
      isCorrect: gradedAnswers[idx].isCorrect,
      explanation: q.explanation,
      points: gradedAnswers[idx].points,
    }));

    // Fetch refreshed progress
    const refreshedProgress = courseId
      ? await Progress.findOne({ userId: req.user._id, courseId })
      : null;

    res.json({
      success: true,
      attempt: attempt.toObject(),
      passed,
      score,
      percentage: score, // alias
      evaluatedAnswers,
      quizCompleted: true,
      courseCompleted: refreshedProgress?.isCompleted || false,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get quiz attempts for current user
// @route GET /api/quizzes/:id/attempts
const getMyAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ userId: req.user._id, quizId: req.params.id })
      .sort({ createdAt: -1 });
    const quiz = await Quiz.findById(req.params.id).select('maxAttempts passingScore');
    res.json({
      success: true,
      attempts,
      remainingAttempts: quiz ? Math.max(0, quiz.maxAttempts - attempts.length) : 0,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create quiz (admin)
// @route POST /api/quizzes
const createQuiz = async (req, res) => {
  try {
    // Default passing score to 60% per platform requirement
    const quizData = { ...req.body, createdBy: req.user._id };
    if (!quizData.passingScore) quizData.passingScore = 60;

    const mongoose = require('mongoose');
    if (!req.body.moduleId || !mongoose.Types.ObjectId.isValid(req.body.moduleId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid moduleId is required'
      });
    }

    if (req.body.courseId && !mongoose.Types.ObjectId.isValid(req.body.courseId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid courseId is required'
      });
    }

    const quiz = await Quiz.create(quizData);
    // Attach to course module
    if (req.body.courseId && req.body.moduleId) {
      const course = await Course.findById(req.body.courseId);
      if (course) {
        const mod = course.modules.id(req.body.moduleId);
        if (mod) { mod.quizId = quiz._id; await course.save(); }
      }
    }
    res.status(201).json({ success: true, quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update quiz (admin)
// @route PUT /api/quizzes/:id
const updateQuiz = async (req, res) => {
  try {
    const mongoose = require('mongoose');
    // Reject empty string or invalid object IDs
    if (!req.body.moduleId || !mongoose.Types.ObjectId.isValid(req.body.moduleId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid moduleId is required'
      });
    }

    if (req.body.courseId && !mongoose.Types.ObjectId.isValid(req.body.courseId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid courseId is required'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid quiz ID'
      });
    }

    const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!quiz) return res.status(404).json({ success: false, message: 'Quiz not found' });
    res.json({ success: true, quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete quiz (admin)
// @route DELETE /api/quizzes/:id
const deleteQuiz = async (req, res) => {
  try {
    await Quiz.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Quiz deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get all quizzes for a course (admin)
// @route GET /api/quizzes/course/:courseId
const getCourseQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ courseId: req.params.courseId });
    res.json({ success: true, quizzes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getQuiz, submitQuiz, getMyAttempts, createQuiz, updateQuiz, deleteQuiz, getCourseQuizzes };
