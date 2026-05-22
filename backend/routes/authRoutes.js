const express = require('express');
const router = express.Router();
const {
  login,
  registerAdmin,
  createStudent,
  getMe,
  getAllUsers,
  updateUser,
  deleteUser,
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// Public routes
router.post('/login', validate(['email', 'password']), login);
router.post('/register-admin', validate(['name', 'email', 'password']), registerAdmin);

// Protected routes
router.use(protect);

router.get('/me', getMe);
router.post(
  '/create-student',
  authorize('admin'),
  validate(['name', 'email', 'password']),
  createStudent
);

// User management (admin only)
router.get('/users', authorize('admin', 'viewer'), getAllUsers);
router.put('/users/:id', authorize('admin'), updateUser);
router.delete('/users/:id', authorize('admin'), deleteUser);

module.exports = router;
