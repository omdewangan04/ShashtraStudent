const express = require('express');
const router = express.Router();
const { getSettings, updateLogo } = require('../controllers/settingsController');
const { protect, strictAdmin } = require('../middleware/auth');
const uploadLocal = require('../config/uploadLocal');

router.get('/', getSettings);
router.put('/logo', protect, strictAdmin, uploadLocal.single('logo'), updateLogo);

module.exports = router;
