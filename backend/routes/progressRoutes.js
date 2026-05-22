const express = require('express');
const router = express.Router();
const {
  getMyProgress,
  getCourseProgress,
  completeLesson,
  getStudentProgress,
  unlockNextModule,
  getAnalytics,
} = require('../controllers/progressController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// IMPORTANT: Specific routes BEFORE parameterized routes to avoid conflicts
router.get('/my', getMyProgress);
router.get('/analytics', authorize('admin', 'viewer'), getAnalytics);
router.get('/student/:studentId', authorize('admin', 'viewer'), getStudentProgress);

router.get('/:courseId', getCourseProgress);

// IMPORTANT: This is POST, never GET — prevents 404 issues
router.post('/:courseId/lesson/:lessonId/complete', authorize('student'), completeLesson);
router.post('/:courseId/module/:moduleId/unlock-next', authorize('student'), unlockNextModule);

module.exports = router;
