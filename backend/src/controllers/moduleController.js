const Course = require('../models/Course');

// @desc Get all modules with course populated
// @route GET /api/modules
const getModules = async (req, res) => {
  try {
    const courses = await Course.find().select('title modules');
    const allModules = [];
    courses.forEach(course => {
      if (course.modules && course.modules.length > 0) {
        course.modules.forEach(mod => {
          allModules.push({
            _id: mod._id,
            title: mod.title,
            courseId: {
              _id: course._id,
              title: course.title
            }
          });
        });
      }
    });
    res.json(allModules);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getModules };
