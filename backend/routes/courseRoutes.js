const express = require('express');
const router = express.Router();
const {
  createCourse,
  getAllCourses,
  getCourse,
  updateCourse,
  deleteCourse,
  addModule,
  updateModule,
  deleteModule,
  addLesson,
  updateLesson,
  deleteLesson,
  assignCourse,
} = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadThumbnail, processThumbnail } = require('../middleware/upload');

router.use(protect);

// ─── Course CRUD ──────────────────────────────────────────────────────────────
router.post(
  '/',
  authorize('admin'),
  uploadThumbnail,
  processThumbnail,
  validate(['title', 'description', 'category']),
  createCourse
);
router.get('/', getAllCourses);
router.get('/:id', getCourse);
router.put('/:id', authorize('admin'), uploadThumbnail, processThumbnail, updateCourse);
router.delete('/:id', authorize('admin'), deleteCourse);

// ─── Course Assignment ────────────────────────────────────────────────────────
router.post('/:id/assign', authorize('admin'), assignCourse);

// ─── Modules ──────────────────────────────────────────────────────────────────
router.post('/:id/modules', authorize('admin'), validate(['title']), addModule);
router.put('/:id/modules/:moduleId', authorize('admin'), updateModule);
router.delete('/:id/modules/:moduleId', authorize('admin'), deleteModule);

// ─── Lessons ──────────────────────────────────────────────────────────────────
router.post(
  '/:id/modules/:moduleId/lessons',
  authorize('admin'),
  validate(['title', 'type']),
  addLesson
);
router.put('/:id/modules/:moduleId/lessons/:lessonId', authorize('admin'), updateLesson);
router.delete('/:id/modules/:moduleId/lessons/:lessonId', authorize('admin'), deleteLesson);

module.exports = router;
