const User = require('../models/User');
const Course = require('../models/Course');
const Progress = require('../models/Progress');
const QuizAttempt = require('../models/QuizAttempt');
const ActivityLog = require('../models/ActivityLog');

// @desc Get admin dashboard analytics
// @route GET /api/analytics/dashboard
const getDashboardAnalytics = async (req, res) => {
  try {
    const [totalStudents, totalCourses, totalAttempts, recentActivity] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Course.countDocuments(),
      QuizAttempt.countDocuments(),
      ActivityLog.find()
        .sort({ date: -1 })
        .limit(20)
        .populate('userId', 'name email'),
    ]);

    const completedCourses = await Progress.countDocuments({ isCompleted: true });
    const passedQuizzes = await QuizAttempt.countDocuments({ passed: true });

    // Total enrollments = sum of all enrolled course arrays
    const students = await User.find({ role: 'student' }).select('enrolledCourses');
    const totalEnrollments = students.reduce((sum, s) => sum + (s.enrolledCourses?.length || 0), 0);
    const completionRate = totalEnrollments > 0 ? Math.round((completedCourses / totalEnrollments) * 100) : 0;

    // Monthly activity for the past 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyActivity = await ActivityLog.aggregate([
      { $match: { date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Course enrollment stats
    const courseStats = await Course.find()
      .select('title enrolledCount totalLessons')
      .sort({ enrolledCount: -1 })
      .limit(5);

    // Quiz performance
    const quizStats = await QuizAttempt.aggregate([
      {
        $group: {
          _id: '$quizId',
          totalAttempts: { $sum: 1 },
          avgScore: { $avg: '$score' },
          passCount: { $sum: { $cond: ['$passed', 1, 0] } },
        },
      },
    ]);

    res.json({
      success: true,
      stats: {
        totalStudents,
        totalCourses,
        totalAttempts,
        completedCourses,
        passedQuizzes,
        totalEnrollments,
        completionRate,
        passRate: totalAttempts > 0 ? Math.round((passedQuizzes / totalAttempts) * 100) : 0,
      },
      // Flatten stats to top-level for easy frontend access
      totalStudents,
      totalCourses,
      totalAttempts,
      completedCourses,
      passedQuizzes,
      totalEnrollments,
      completionRate,
      passRate: totalAttempts > 0 ? Math.round((passedQuizzes / totalAttempts) * 100) : 0,
      monthlyActivity,
      courseStats,
      quizStats,
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get student analytics
// @route GET /api/analytics/student
const getStudentAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const [progressList, quizAttempts, activityLogs] = await Promise.all([
      Progress.find({ userId }).populate('courseId', 'title thumbnail category totalLessons level'),
      QuizAttempt.find({ userId }).sort({ createdAt: -1 }).limit(10).populate('quizId', 'title'),
      ActivityLog.find({ userId }).sort({ date: -1 }).limit(30),
    ]);

    const totalLearningTime = progressList.reduce((sum, p) => sum + (p.totalTimeSpent || 0), 0);
    const completedCourses = progressList.filter(p => p.isCompleted).length;
    const avgProgress = progressList.length > 0
      ? Math.round(progressList.reduce((sum, p) => sum + p.overallProgress, 0) / progressList.length)
      : 0;

    // Weekly activity (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyActivity = await ActivityLog.aggregate([
      { $match: { userId, date: { $gte: weekAgo } } },
      { $group: { _id: { $dayOfWeek: '$date' }, count: { $sum: 1 } } },
      { $sort: { '_id': 1 } },
    ]);

    res.json({
      success: true,
      stats: {
        enrolledCourses: progressList.length,
        completedCourses,
        totalLearningTime,
        avgProgress,
        quizzesTaken: quizAttempts.length,
        avgQuizScore: quizAttempts.length > 0
          ? Math.round(quizAttempts.reduce((s, a) => s + a.score, 0) / quizAttempts.length)
          : 0,
      },
      progressList,
      recentQuizAttempts: quizAttempts,
      recentActivity: activityLogs,
      weeklyActivity,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get tracking data for a student (admin/viewer)
// @route GET /api/analytics/student/:studentId
const getStudentTracking = async (req, res) => {
  try {
    const userId = req.params.studentId;
    const [student, progressList, quizAttempts, activityLogs] = await Promise.all([
      User.findById(userId).select('-password').populate('enrolledCourses', 'title thumbnail category'),
      Progress.find({ userId }).populate('courseId', 'title thumbnail category level totalLessons modules'),
      QuizAttempt.find({ userId }).sort({ createdAt: -1 }).populate('quizId', 'title passingScore'),
      ActivityLog.find({ userId }).sort({ date: -1 }).limit(50),
    ]);

    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    res.json({ success: true, student, progressList, quizAttempts, activityLogs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get all students progress for viewer dashboard
// @route GET /api/analytics/viewer
const getViewerDashboard = async (req, res) => {
  try {
    const [students, allProgress, allAttempts] = await Promise.all([
      User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 }),
      Progress.find().populate('courseId', 'title category level totalLessons'),
      QuizAttempt.find().sort({ createdAt: -1 }),
    ]);

    // Build per-student summary
    const studentSummaries = students.map(student => {
      const studentProgress = allProgress.filter(p => p.userId.toString() === student._id.toString());
      const studentAttempts = allAttempts.filter(a => a.userId.toString() === student._id.toString());

      const completedCourses = studentProgress.filter(p => p.isCompleted).length;
      const pendingCourses = studentProgress.filter(p => !p.isCompleted).length;

      const passedQuizzes = studentAttempts.filter(a => a.passed).length;
      const avgScore = studentAttempts.length > 0
        ? Math.round(studentAttempts.reduce((s, a) => s + a.score, 0) / studentAttempts.length)
        : 0;

      return {
        student: {
          _id: student._id,
          name: student.name,
          email: student.email,
          mobile: student.mobile,
          isActive: student.isActive,
          createdAt: student.createdAt,
          lastLogin: student.lastLogin,
        },
        stats: {
          enrolledCourses: studentProgress.length,
          completedCourses,
          pendingCourses,
          quizzesTaken: studentAttempts.length,
          passedQuizzes,
          avgScore,
        },
        progress: studentProgress,
      };
    });

    // Global stats
    const totalStudents = students.length;
    const totalCompletions = allProgress.filter(p => p.isCompleted).length;
    const totalPassedQuizzes = allAttempts.filter(a => a.passed).length;

    res.json({
      success: true,
      stats: {
        totalStudents,
        totalCompletions,
        totalPassedQuizzes,
        totalQuizAttempts: allAttempts.length,
        passRate: allAttempts.length > 0 ? Math.round((totalPassedQuizzes / allAttempts.length) * 100) : 0,
      },
      studentSummaries,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getDashboardAnalytics, getStudentAnalytics, getStudentTracking, getViewerDashboard };
