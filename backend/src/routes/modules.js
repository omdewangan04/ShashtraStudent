const express = require('express');
const router = express.Router();
const { getModules } = require('../controllers/moduleController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getModules);

module.exports = router;
