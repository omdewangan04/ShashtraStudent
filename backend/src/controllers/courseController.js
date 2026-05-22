const Course = require('../models/Course');
const Progress = require('../models/Progress');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

// @desc Get all published courses
// @route GET /api/courses
const getCourses = async (req, res) => {
  try {
    const { search, category, level, page = 1, limit = 12 } = req.query;
    const query = { isPublished: true };
    if (search) query.$text = { $search: search };
    if (category) query.category = category;
    if (level) query.level = level;

    const courses = await Course.find(query)
      .select('title shortDescription thumbnail category level tags totalDuration totalLessons enrolledCount createdAt')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Course.countDocuments(query);
    res.json({ success: true, courses, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get all courses (admin)
// @route GET /api/courses/admin/all
const getAllCoursesAdmin = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json({ success: true, courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get single course
// @route GET /api/courses/:id
const getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('modules.quizId', 'title passingScore');
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create course (admin)
// @route POST /api/courses
const createCourse = async (req, res) => {
  try {
    let thumbnail = '';
    if (req.file) {
      thumbnail = req.file.path.startsWith('http') ? req.file.path : `/uploads/${req.file.filename}`;
    }
    const courseData = { ...req.body, thumbnail, createdBy: req.user._id };
    if (typeof courseData.tags === 'string') courseData.tags = courseData.tags.split(',').map(t => t.trim());
    if (typeof courseData.modules === 'string') courseData.modules = JSON.parse(courseData.modules);

    const course = await Course.create(courseData);
    res.status(201).json({ success: true, course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update course (admin)
// @route PUT /api/courses/:id
const updateCourse = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.thumbnail = req.file.path.startsWith('http') ? req.file.path : `/uploads/${req.file.filename}`;
    }
    if (typeof updateData.tags === 'string') updateData.tags = updateData.tags.split(',').map(t => t.trim());
    if (typeof updateData.modules === 'string') updateData.modules = JSON.parse(updateData.modules);

    const course = await Course.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete course (admin)
// @route DELETE /api/courses/:id
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    await Progress.deleteMany({ courseId: req.params.id });
    res.json({ success: true, message: 'Course deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Upload lesson video
// @route POST /api/courses/:courseId/modules/:moduleId/lessons/:lessonId/upload
const uploadLessonContent = async (req, res) => {
  try {
    const { courseId, moduleId, lessonId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    const mod = course.modules.id(moduleId);
    if (!mod) return res.status(404).json({ success: false, message: 'Module not found' });

    const lesson = mod.lessons.id(lessonId);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });

    if (req.file) lesson.content = req.file.path;
    await course.save();
    res.json({ success: true, lesson });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getCourses, getAllCoursesAdmin, getCourse, createCourse, updateCourse, deleteCourse, uploadLessonContent };
