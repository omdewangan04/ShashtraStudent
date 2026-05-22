const Progress = require('../models/Progress');
const Course = require('../models/Course');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const sendResponse = require('../utils/sendResponse');
const validateObjectId = require('../utils/objectIdValidator');
const mongoose = require('mongoose');

// ─── Helper: Initialize progress for all modules/lessons ─────────────────────
const initializeProgressModules = (course) => {
  return course.modules.map((mod, modIndex) => ({
    moduleId: mod._id,
    isCompleted: false,
    isUnlocked: modIndex === 0, // Only first module unlocked initially
    completedAt: null,
    quizPassed: false,
    quizScore: null,
    lessons: mod.lessons.map((lesson) => ({
      lessonId: lesson._id,
      isCompleted: false,
      completedAt: null,
      timeSpent: 0,
    })),
  }));
};

// ─── GET /api/progress/my ─────────────────────────────────────────────────────
exports.getMyProgress = asyncHandler(async (req, res, next) => {
  const assignedCourseIds = req.user.assignedCourses || [];

  // Auto-create Progress stubs for any assigned course with no Progress doc yet
  if (assignedCourseIds.length > 0) {
    const existingDocs = await Progress.find({ studentId: req.user._id }).select('courseId');
    const existingCourseIds = new Set(existingDocs.map((p) => p.courseId.toString()));

    const missing = assignedCourseIds.filter(
      (id) => !existingCourseIds.has(id.toString())
    );

    if (missing.length > 0) {
      const stubs = missing.map((courseId) => ({
        studentId: req.user._id,
        courseId,
        overallProgress: 0,
        completedLessons: 0,
        totalTimeSpent: 0,
        isCourseCompleted: false,
        modules: [],
      }));
      await Progress.insertMany(stubs, { ordered: false }).catch(() => {});
    }
  }

  const progressList = await Progress.find({ studentId: req.user._id })
    .populate('courseId', 'title thumbnail category level totalLessons totalDuration')
    .sort('-lastAccessedAt');

  sendResponse(res, 200, 'Progress fetched', { progress: progressList });
});

// ─── GET /api/progress/:courseId ─────────────────────────────────────────────
exports.getCourseProgress = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.courseId, 'Course ID');

  let progress = await Progress.findOne({
    studentId: req.user._id,
    courseId: req.params.courseId,
  }).populate('courseId', 'title thumbnail category level totalLessons modules');

  if (!progress) {
    // Auto-initialize progress if enrolled
    const course = await Course.findById(req.params.courseId);
    if (!course) return next(new AppError('Course not found.', 404));

    progress = await Progress.create({
      studentId: req.user._id,
      courseId: req.params.courseId,
      modules: initializeProgressModules(course),
    });
    progress = await Progress.findById(progress._id).populate('courseId', 'title thumbnail category level totalLessons modules');
  }

  sendResponse(res, 200, 'Course progress fetched', { progress });
});

// ─── POST /api/progress/:courseId/lesson/:lessonId/complete ──────────────────
// IMPORTANT: This is POST, not GET.
exports.completeLesson = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.courseId, 'Course ID');
  validateObjectId(req.params.lessonId, 'Lesson ID');

  const { moduleId, timeSpent = 0 } = req.body;
  if (!moduleId) return next(new AppError('moduleId is required in request body.', 400));
  validateObjectId(moduleId, 'Module ID');

  // ─── 1. Load course ─────────────────────────────────────────────────────
  const course = await Course.findById(req.params.courseId);
  if (!course) return next(new AppError('Course not found.', 404));

  // ─── 2. Verify module and lesson exist in course ────────────────────────
  const courseModule = course.modules.id(moduleId);
  if (!courseModule) return next(new AppError('Module not found in course.', 404));

  const courseLesson = courseModule.lessons.id(req.params.lessonId);
  if (!courseLesson) return next(new AppError('Lesson not found in module.', 404));

  // ─── 3. Find or create progress ─────────────────────────────────────────
  let progress = await Progress.findOne({
    studentId: req.user._id,
    courseId: req.params.courseId,
  });

  if (!progress) {
    progress = await Progress.create({
      studentId: req.user._id,
      courseId: req.params.courseId,
      modules: initializeProgressModules(course),
    });
  }

  // ─── 4. Find module progress ─────────────────────────────────────────────
  let modProgress = progress.modules.find(
    (m) => m.moduleId.toString() === moduleId.toString()
  );

  if (!modProgress) {
    // Initialize if missing (e.g., new module added after enrollment)
    progress.modules.push({
      moduleId: new mongoose.Types.ObjectId(moduleId),
      isUnlocked: true,
      lessons: courseModule.lessons.map((l) => ({
        lessonId: l._id,
        isCompleted: false,
        completedAt: null,
        timeSpent: 0,
      })),
    });
    modProgress = progress.modules[progress.modules.length - 1];
  }

  // ─── 5. Find lesson progress ──────────────────────────────────────────────
  let lessonProgress = modProgress.lessons.find(
    (l) => l.lessonId.toString() === req.params.lessonId.toString()
  );

  if (!lessonProgress) {
    modProgress.lessons.push({
      lessonId: new mongoose.Types.ObjectId(req.params.lessonId),
      isCompleted: false,
      completedAt: null,
      timeSpent: 0,
    });
    lessonProgress = modProgress.lessons[modProgress.lessons.length - 1];
  }

  const wasAlreadyCompleted = lessonProgress.isCompleted;

  // ─── 6. Mark lesson as completed ─────────────────────────────────────────
  lessonProgress.isCompleted = true;
  lessonProgress.completedAt = lessonProgress.completedAt || new Date();
  lessonProgress.timeSpent += Number(timeSpent) || 0;

  // ─── 7. Update last accessed ──────────────────────────────────────────────
  progress.lastAccessedAt = new Date();
  progress.lastAccessedLesson = {
    moduleId: new mongoose.Types.ObjectId(moduleId),
    lessonId: new mongoose.Types.ObjectId(req.params.lessonId),
  };
  progress.totalTimeSpent += Number(timeSpent) || 0;

  // ─── 8. Recount completed lessons ────────────────────────────────────────
  let completedCount = 0;
  progress.modules.forEach((m) => {
    m.lessons.forEach((l) => { if (l.isCompleted) completedCount++; });
  });
  progress.completedLessons = completedCount;

  // ─── 9. Update overall progress % ────────────────────────────────────────
  const totalLessons = course.totalLessons || 1;
  progress.overallProgress = Math.min(
    100,
    Math.round((completedCount / totalLessons) * 100)
  );

  // ─── 10. Check module completion ─────────────────────────────────────────
  const allLessonsInModuleCompleted = modProgress.lessons.every((l) => l.isCompleted);
  if (allLessonsInModuleCompleted && !modProgress.isCompleted) {
    modProgress.isCompleted = true;
    modProgress.completedAt = new Date();

    // ─── 11. Unlock next module ────────────────────────────────────────────
    const currentModuleIndex = course.modules.findIndex(
      (m) => m._id.toString() === moduleId.toString()
    );
    const currentCourseModule = course.modules[currentModuleIndex];
    const nextCourseModule = course.modules[currentModuleIndex + 1];

    // Only auto-unlock next module if there is NO quiz for the current module
    if (nextCourseModule && !currentCourseModule.quizId) {
      const nextModProgress = progress.modules.find(
        (m) => m.moduleId.toString() === nextCourseModule._id.toString()
      );
      if (nextModProgress && !nextModProgress.isUnlocked) {
        nextModProgress.isUnlocked = true;
      }
    }
  }

  // ─── 12. Trigger course completion ───────────────────────────────────────
  if (progress.overallProgress === 100 && !progress.isCourseCompleted) {
    progress.isCourseCompleted = true;
    progress.courseCompletedAt = new Date();

    await ActivityLog.create({
      studentId: req.user._id,
      courseId: req.params.courseId,
      action: 'course_completed',
      metadata: { completedAt: new Date() },
    });
  }

  await progress.save();

  // ─── 13. Create activity log ──────────────────────────────────────────────
  if (!wasAlreadyCompleted) {
    await ActivityLog.create({
      studentId: req.user._id,
      courseId: req.params.courseId,
      moduleId: new mongoose.Types.ObjectId(moduleId),
      lessonId: new mongoose.Types.ObjectId(req.params.lessonId),
      action: 'lesson_completed',
      metadata: { timeSpent, overallProgress: progress.overallProgress },
    });

    if (allLessonsInModuleCompleted) {
      await ActivityLog.create({
        studentId: req.user._id,
        courseId: req.params.courseId,
        moduleId: new mongoose.Types.ObjectId(moduleId),
        action: 'module_completed',
      });
    }
  }

  sendResponse(res, 200, 'Lesson marked as completed', {
    progress: {
      overallProgress: progress.overallProgress,
      completedLessons: progress.completedLessons,
      isCourseCompleted: progress.isCourseCompleted,
      courseCompletedAt: progress.courseCompletedAt,
      lastAccessedAt: progress.lastAccessedAt,
    },
    moduleProgress: modProgress,
    lessonProgress,
  });
});

// ─── GET /api/progress/student/:studentId ────────────────────────────────────
exports.getStudentProgress = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.studentId, 'Student ID');

  const progressList = await Progress.find({ studentId: req.params.studentId })
    .populate('courseId', 'title thumbnail category level totalLessons');

  sendResponse(res, 200, 'Student progress fetched', { progress: progressList });
});

// ─── POST /api/progress/:courseId/module/:moduleId/unlock-next ───────────────
exports.unlockNextModule = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.courseId, 'Course ID');
  validateObjectId(req.params.moduleId, 'Module ID');

  const course = await Course.findById(req.params.courseId);
  if (!course) return next(new AppError('Course not found.', 404));

  const progress = await Progress.findOne({
    studentId: req.user._id,
    courseId: req.params.courseId,
  });
  if (!progress) return next(new AppError('Progress not found.', 404));

  const currentModuleIndex = course.modules.findIndex(
    (m) => m._id.toString() === req.params.moduleId.toString()
  );
  if (currentModuleIndex === -1) return next(new AppError('Module not found.', 404));

  const nextCourseModule = course.modules[currentModuleIndex + 1];
  if (!nextCourseModule) {
    return sendResponse(res, 200, 'No next module to unlock — this is the last module.', null);
  }

  const nextModProgress = progress.modules.find(
    (m) => m.moduleId.toString() === nextCourseModule._id.toString()
  );
  if (nextModProgress) {
    nextModProgress.isUnlocked = true;
    await progress.save();
  }

  sendResponse(res, 200, 'Next module unlocked', { unlockedModuleId: nextCourseModule._id });
});

// ─── GET /api/progress/analytics ─────────────────────────────────────────────
exports.getAnalytics = asyncHandler(async (req, res, next) => {
  const { period = 'weekly', studentId } = req.query;

  const matchFilter = {};
  if (studentId) {
    validateObjectId(studentId, 'Student ID');
    matchFilter.studentId = new mongoose.Types.ObjectId(studentId);
  }

  // Date range
  const now = new Date();
  let startDate;
  if (period === 'daily') startDate = new Date(now.setHours(0, 0, 0, 0));
  else if (period === 'weekly') startDate = new Date(now.setDate(now.getDate() - 7));
  else if (period === 'monthly') startDate = new Date(now.setMonth(now.getMonth() - 1));

  if (startDate) matchFilter.date = { $gte: startDate };

  const [activityStats, progressStats] = await Promise.all([
    ActivityLog.aggregate([
      { $match: matchFilter },
      { $group: { _id: '$action', count: { $sum: 1 } } },
    ]),
    Progress.aggregate([
      ...(studentId ? [{ $match: { studentId: new mongoose.Types.ObjectId(studentId) } }] : []),
      {
        $group: {
          _id: null,
          avgProgress: { $avg: '$overallProgress' },
          totalTimeSpent: { $sum: '$totalTimeSpent' },
          completedCourses: { $sum: { $cond: ['$isCourseCompleted', 1, 0] } },
          totalEnrollments: { $sum: 1 },
        },
      },
    ]),
  ]);

  sendResponse(res, 200, 'Analytics fetched', {
    activityStats,
    progressStats: progressStats[0] || {},
    period,
  });
});
