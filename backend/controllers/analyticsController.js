const Progress = require('../models/Progress');
const ActivityLog = require('../models/ActivityLog');
const Course = require('../models/Course');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const sendResponse = require('../utils/sendResponse');
const validateObjectId = require('../utils/objectIdValidator');
const mongoose = require('mongoose');

// ─── GET /api/analytics/dashboard ────────────────────────────────────────────
exports.getDashboard = asyncHandler(async (req, res, next) => {
  const [
    totalStudents,
    totalCourses,
    totalEnrollments,
    completedCourses,
    recentActivity,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Course.countDocuments(),
    Progress.countDocuments(),
    Progress.countDocuments({ isCourseCompleted: true }),
    ActivityLog.find()
      .sort('-date')
      .limit(10)
      .populate('studentId', 'name email')
      .populate('courseId', 'title'),
  ]);

  sendResponse(res, 200, 'Dashboard analytics fetched', {
    totalStudents,
    totalCourses,
    totalEnrollments,
    completedCourses,
    completionRate: totalEnrollments
      ? Math.round((completedCourses / totalEnrollments) * 100)
      : 0,
    recentActivity,
  });
});

// ─── GET /api/analytics/course/:courseId ─────────────────────────────────────
exports.getCourseAnalytics = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.courseId, 'Course ID');

  const courseId = new mongoose.Types.ObjectId(req.params.courseId);

  const [stats, topStudents] = await Promise.all([
    Progress.aggregate([
      { $match: { courseId } },
      {
        $group: {
          _id: null,
          totalEnrollments: { $sum: 1 },
          avgProgress: { $avg: '$overallProgress' },
          completedCount: { $sum: { $cond: ['$isCourseCompleted', 1, 0] } },
          avgTimeSpent: { $avg: '$totalTimeSpent' },
        },
      },
    ]),
    Progress.find({ courseId })
      .sort('-overallProgress')
      .limit(5)
      .populate('studentId', 'name email'),
  ]);

  sendResponse(res, 200, 'Course analytics fetched', {
    stats: stats[0] || {},
    topStudents,
  });
});

// ─── GET /api/analytics/student/:studentId ────────────────────────────────────
exports.getStudentAnalytics = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.studentId, 'Student ID');

  const studentId = new mongoose.Types.ObjectId(req.params.studentId);

  const [progress, activity] = await Promise.all([
    Progress.find({ studentId })
      .populate('courseId', 'title thumbnail category level'),
    ActivityLog.find({ studentId }).sort('-date').limit(20),
  ]);

  const summary = {
    totalCourses: progress.length,
    completedCourses: progress.filter((p) => p.isCourseCompleted).length,
    avgProgress:
      progress.length
        ? Math.round(progress.reduce((s, p) => s + p.overallProgress, 0) / progress.length)
        : 0,
    totalTimeSpent: progress.reduce((s, p) => s + p.totalTimeSpent, 0),
  };

  sendResponse(res, 200, 'Student analytics fetched', { summary, progress, activity });
});

// ─── GET /api/analytics/activity ─────────────────────────────────────────────
exports.getActivityAnalytics = asyncHandler(async (req, res, next) => {
  const { days = 30 } = req.query;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));

  const activity = await ActivityLog.aggregate([
    { $match: { date: { $gte: startDate } } },
    {
      $group: {
        _id: {
          date: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          action: '$action',
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.date': 1 } },
  ]);

  sendResponse(res, 200, 'Activity analytics fetched', { activity, days: parseInt(days) });
});
