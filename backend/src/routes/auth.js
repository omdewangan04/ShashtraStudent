const express = require('express');
const router = express.Router();
const { login, getMe, updateProfile, changePassword, markNotificationRead } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { uploadProfile } = require('../config/cloudinary');

router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, uploadProfile.single('profileImage'), updateProfile);
router.put('/change-password', protect, changePassword);
router.put('/notifications/:id/read', protect, markNotificationRead);

module.exports = router;
