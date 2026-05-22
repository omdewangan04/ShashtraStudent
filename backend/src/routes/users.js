const express = require('express');
const router = express.Router();
const { getStudents, getStudent, createStudent, updateStudent, resetPassword, deleteStudent, assignCourse } = require('../controllers/userController');
const { protect, adminOnly, strictAdmin } = require('../middleware/auth');

router.get('/', protect, adminOnly, getStudents);
router.get('/:id', protect, adminOnly, getStudent);
router.post('/', protect, strictAdmin, createStudent);
router.put('/:id', protect, strictAdmin, updateStudent);
router.put('/:id/reset-password', protect, strictAdmin, resetPassword);
router.delete('/:id', protect, strictAdmin, deleteStudent);
router.post('/:id/assign-course', protect, strictAdmin, assignCourse);

module.exports = router;
