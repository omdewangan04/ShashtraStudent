const express = require('express');
const router = express.Router();
const {
  uploadThumbnail,
  uploadVideo,
  uploadPDF,
  uploadAvatar,
} = require('../controllers/uploadController');
const {
  uploadThumbnail: multerThumbnail,
  processThumbnail,
  uploadVideo: multerVideo,
  processVideo,
  uploadPDF: multerPDF,
  processPDF,
  uploadAvatar: multerAvatar,
  processAvatar,
} = require('../middleware/upload');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/thumbnail', authorize('admin'), multerThumbnail, processThumbnail, uploadThumbnail);
router.post('/video', authorize('admin'), multerVideo, processVideo, uploadVideo);
router.post('/pdf', authorize('admin'), multerPDF, processPDF, uploadPDF);
router.post('/avatar', multerAvatar, processAvatar, uploadAvatar);

module.exports = router;
