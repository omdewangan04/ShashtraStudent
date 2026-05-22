const express = require('express');
const router = express.Router();
const {
  getCourseProgress,
  markLessonComplete,
  getMyProgress,
  getStudentProgress,
  unlockNextModule,
} = require('../controllers/progressController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/my', protect, getMyProgress);
router.get('/student/:studentId', protect, adminOnly, getStudentProgress);
router.get('/:courseId', protect, getCourseProgress);
router.post('/:courseId/lesson/:lessonId/complete', protect, markLessonComplete);
router.post('/:courseId/module/:moduleId/unlock-next', protect, unlockNextModule);

module.exports = router;
