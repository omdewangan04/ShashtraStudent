const User = require('../models/User');
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const { generateToken } = require('../utils/generateToken');
const bcrypt = require('bcryptjs');

// @desc Get all students (admin)
// @route GET /api/users
const getStudents = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const query = { role: 'student' };
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    const students = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await User.countDocuments(query);
    res.json({ success: true, students, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get single student
// @route GET /api/users/:id
const getStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select('-password').populate('enrolledCourses', 'title thumbnail');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create student (admin only)
// @route POST /api/users
const createStudent = async (req, res) => {
  try {
    const { name, email, password, mobile, enrolledCourses = [] } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already exists' });

    const student = await User.create({
      name, email, password, mobile,
      role: 'student',
      enrolledCourses,
      createdBy: req.user._id,
    });

    // Increment enrolled count on courses
    if (enrolledCourses.length > 0) {
      await Course.updateMany({ _id: { $in: enrolledCourses } }, { $inc: { enrolledCount: 1 } });
    }

    res.status(201).json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update student (admin)
// @route PUT /api/users/:id
const updateStudent = async (req, res) => {
  try {
    const { name, email, mobile, isActive, enrolledCourses } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (mobile !== undefined) updateData.mobile = mobile;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (enrolledCourses) updateData.enrolledCourses = enrolledCourses;

    const student = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select('-password');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Reset student password (admin)
// @route PUT /api/users/:id/reset-password
const resetPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    student.password = newPassword;
    await student.save();
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete student (admin)
// @route DELETE /api/users/:id
const deleteStudent = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Progress.deleteMany({ userId: req.params.id });
    res.json({ success: true, message: 'Student deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Assign course to student
// @route POST /api/users/:id/assign-course
const assignCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    if (!student.enrolledCourses.includes(courseId)) {
      student.enrolledCourses.push(courseId);
      await student.save();
      await Course.findByIdAndUpdate(courseId, { $inc: { enrolledCount: 1 } });

      // Add notification
      student.notifications.push({ message: 'You have been enrolled in a new course!', type: 'success' });
      await student.save();
    }
    res.json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getStudents, getStudent, createStudent, updateStudent, resetPassword, deleteStudent, assignCourse };
