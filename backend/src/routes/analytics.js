const express = require('express');
const router = express.Router();
const {
  getDashboardAnalytics,
  getStudentAnalytics,
  getStudentTracking,
  getViewerDashboard,
} = require('../controllers/analyticsController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/dashboard', protect, adminOnly, getDashboardAnalytics);
router.get('/student', protect, getStudentAnalytics);
router.get('/viewer', protect, adminOnly, getViewerDashboard);
router.get('/student/:studentId', protect, adminOnly, getStudentTracking);

module.exports = router;
