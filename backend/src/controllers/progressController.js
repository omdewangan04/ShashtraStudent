const Progress = require('../models/Progress');
const Course = require('../models/Course');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

// Helper: check if a course has any module with a quiz
const courseHasQuiz = (course) => course.modules.some(m => m.quizId);

// @desc Get or init progress for a course
// @route GET /api/progress/:courseId
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    let progress = await Progress.findOne({ userId: req.user._id, courseId });
    if (!progress) {
      const modules = course.modules.map((mod, idx) => ({
        moduleId: mod._id,
        isUnlocked: idx === 0,
        lessons: mod.lessons.map(l => ({ lessonId: l._id, completed: false })),
      }));
      progress = await Progress.create({
        userId: req.user._id,
        courseId,
        modules,
        totalLessons: course.totalLessons,
      });
    }
    res.json({ success: true, progress });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Mark lesson complete
// @route POST /api/progress/:courseId/lesson/:lessonId/complete
const markLessonComplete = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const { moduleId, timeSpent = 0 } = req.body;

    let progress = await Progress.findOne({ userId: req.user._id, courseId });
    if (!progress) return res.status(404).json({ success: false, message: 'Progress not found' });

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    let modProgress = progress.modules.find(m => m.moduleId.toString() === moduleId);

    // Sync module if missing
    if (!modProgress) {
      const courseModule = course.modules.find(m => m._id.toString() === moduleId);
      if (!courseModule) return res.status(404).json({ success: false, message: 'Module not found in course' });

      const newModProgress = {
        moduleId: courseModule._id,
        isUnlocked: progress.modules.length === 0,
        lessons: courseModule.lessons.map(l => ({ lessonId: l._id, completed: false })),
      };
      progress.modules.push(newModProgress);
      modProgress = progress.modules[progress.modules.length - 1];
    }

    let lessonProgress = modProgress.lessons.find(l => l.lessonId.toString() === lessonId);

    // Sync lesson if missing
    if (!lessonProgress) {
      const courseModule = course.modules.find(m => m._id.toString() === moduleId);
      const courseLesson = courseModule?.lessons.find(l => l._id.toString() === lessonId);
      if (!courseLesson) return res.status(404).json({ success: false, message: 'Lesson not found in course' });

      modProgress.lessons.push({ lessonId: courseLesson._id, completed: false });
      lessonProgress = modProgress.lessons[modProgress.lessons.length - 1];
    }

    if (lessonProgress && !lessonProgress.completed) {
      lessonProgress.completed = true;
      lessonProgress.completedAt = new Date();
      lessonProgress.timeSpent = timeSpent;
      progress.totalTimeSpent = (progress.totalTimeSpent || 0) + timeSpent;
    }

    // Check if all lessons in this module are complete
    const allLessonsComplete = modProgress.lessons.every(l => l.completed);
    const courseModule = course.modules.find(m => m._id.toString() === moduleId);
    const moduleHasQuiz = !!courseModule?.quizId;

    if (allLessonsComplete && !moduleHasQuiz) {
      // No quiz for this module — mark module complete and unlock next
      modProgress.completed = true;
      modProgress.completedAt = new Date();
      const modIndex = progress.modules.findIndex(m => m.moduleId.toString() === moduleId);
      if (modIndex < progress.modules.length - 1) {
        progress.modules[modIndex + 1].isUnlocked = true;
      }
    }

    // Recalculate overall lesson progress
    const totalLessons = progress.modules.reduce((sum, m) => sum + m.lessons.length, 0);
    const completedLessons = progress.modules.reduce((sum, m) => sum + m.lessons.filter(l => l.completed).length, 0);
    progress.overallProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    progress.completedLessons = completedLessons;
    progress.totalLessons = totalLessons;
    progress.lastAccessedAt = new Date();
    progress.lastLessonId = lessonId;

    // Mark allLessonsCompleted flag (separate from isCompleted which requires quiz pass)
    progress.allLessonsCompleted = completedLessons === totalLessons && totalLessons > 0;

    // Only set isCompleted if ALL lessons done AND (no quiz in course OR quiz already passed)
    const hasAnyQuiz = courseHasQuiz(course);
    const allModulesQuizPassed = progress.modules.every(m => {
      const cm = course.modules.find(mod => mod._id.toString() === m.moduleId.toString());
      if (!cm?.quizId) return true; // no quiz needed
      return m.quizPassed;
    });

    if (progress.allLessonsCompleted && (!hasAnyQuiz || allModulesQuizPassed)) {
      progress.isCompleted = true;
      progress.completedAt = new Date();
    }

    await progress.save();
    await ActivityLog.create({ userId: req.user._id, action: 'lesson_complete', courseId, moduleId, lessonId });
    res.json({ success: true, progress });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get all progress for a student
// @route GET /api/progress/my
const getMyProgress = async (req, res) => {
  try {
    const QuizAttempt = require('../models/QuizAttempt');

    // Sync enrolled courses to ensure Progress documents exist
    const user = await User.findById(req.user._id).populate('enrolledCourses');
    if (user && user.enrolledCourses) {
      for (const course of user.enrolledCourses) {
        let progress = await Progress.findOne({ userId: req.user._id, courseId: course._id });
        if (!progress) {
          const modules = course.modules ? course.modules.map((mod, idx) => ({
            moduleId: mod._id,
            isUnlocked: idx === 0,
            lessons: mod.lessons.map(l => ({ lessonId: l._id, completed: false })),
          })) : [];
          await Progress.create({
            userId: req.user._id,
            courseId: course._id,
            modules,
            totalLessons: course.totalLessons || 0,
          });
        }
      }
    }

    const progressList = await Progress.find({ userId: req.user._id })
      .populate('courseId', 'title thumbnail category level totalLessons');

    // Fetch quiz stats
    const quizAttempts = await QuizAttempt.find({ userId: req.user._id });
    const quizzesTaken = new Set(quizAttempts.map(q => q.quizId.toString())).size;
    const passedQuizzes = quizAttempts.filter(q => q.passed).length;
    const avgQuizScore = quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((sum, q) => sum + (q.score || 0), 0) / quizAttempts.length)
      : 0;

    const completedCourses = progressList.filter(p => p.isCompleted).length;
    const pendingCourses = progressList.filter(p => !p.isCompleted).length;

    res.json({
      success: true,
      progress: progressList,
      quizStats: {
        quizzesTaken,
        passedQuizzes,
        avgQuizScore,
        completedCourses,
        pendingCourses,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get student progress (admin)
// @route GET /api/progress/student/:studentId
const getStudentProgress = async (req, res) => {
  try {
    const progressList = await Progress.find({ userId: req.params.studentId })
      .populate('courseId', 'title thumbnail category level totalLessons');
    res.json({ success: true, progress: progressList });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Unlock next module after quiz pass
// @route POST /api/progress/:courseId/module/:moduleId/unlock-next
const unlockNextModule = async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    const progress = await Progress.findOne({ userId: req.user._id, courseId });
    if (!progress) return res.status(404).json({ success: false, message: 'Progress not found' });

    const course = await Course.findById(courseId);

    const modIndex = progress.modules.findIndex(m => m.moduleId.toString() === moduleId);
    if (modIndex !== -1) {
      progress.modules[modIndex].completed = true;
      progress.modules[modIndex].completedAt = new Date();
      progress.modules[modIndex].quizPassed = true;
      if (modIndex < progress.modules.length - 1) {
        progress.modules[modIndex + 1].isUnlocked = true;
      }
    }

    // Check if all modules are now complete
    if (course) {
      const allModulesQuizPassed = progress.modules.every(m => {
        const cm = course.modules.find(mod => mod._id.toString() === m.moduleId.toString());
        if (!cm?.quizId) return m.completed; // no quiz — check if lessons done
        return m.quizPassed;
      });

      if (progress.allLessonsCompleted && allModulesQuizPassed) {
        progress.isCompleted = true;
        progress.completedAt = progress.completedAt || new Date();
      }
    }

    await progress.save();
    res.json({ success: true, progress });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



module.exports = {
  getCourseProgress,
  markLessonComplete,
  getMyProgress,
  getStudentProgress,
  unlockNextModule,
};
