const express = require('express');
const router = express.Router();
const { getCourses, getAllCoursesAdmin, getCourse, createCourse, updateCourse, deleteCourse, uploadLessonContent } = require('../controllers/courseController');
const { protect, adminOnly, strictAdmin } = require('../middleware/auth');
const { uploadImage, uploadVideo, uploadPDF } = require('../config/cloudinary');
const uploadLocal = require('../config/uploadLocal');
const multer = require('multer');

router.get('/', getCourses);
router.get('/admin/all', protect, adminOnly, getAllCoursesAdmin);
router.get('/:id', protect, getCourse);
router.post('/', protect, strictAdmin, uploadLocal.single('thumbnail'), createCourse);
router.put('/:id', protect, strictAdmin, uploadLocal.single('thumbnail'), updateCourse);
router.delete('/:id', protect, strictAdmin, deleteCourse);
router.post('/:courseId/modules/:moduleId/lessons/:lessonId/upload-video', protect, strictAdmin, uploadVideo.single('video'), uploadLessonContent);
router.post('/:courseId/modules/:moduleId/lessons/:lessonId/upload-pdf', protect, strictAdmin, uploadPDF.single('pdf'), uploadLessonContent);

module.exports = router;
