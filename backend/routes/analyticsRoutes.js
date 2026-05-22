const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getCourseAnalytics,
  getStudentAnalytics,
  getActivityAnalytics,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin', 'viewer'));

router.get('/dashboard', getDashboard);
router.get('/activity', getActivityAnalytics);
router.get('/course/:courseId', getCourseAnalytics);
router.get('/student/:studentId', getStudentAnalytics);

module.exports = router;
