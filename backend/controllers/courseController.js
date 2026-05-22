const Course = require('../models/Course');
const Progress = require('../models/Progress');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const sendResponse = require('../utils/sendResponse');
const validateObjectId = require('../utils/objectIdValidator');

// ─── POST /api/courses ────────────────────────────────────────────────────────
exports.createCourse = asyncHandler(async (req, res, next) => {
  const { title, description, category, level, thumbnail } = req.body;

  const course = await Course.create({
    title,
    description,
    category,
    level,
    thumbnail: thumbnail || '',
    createdBy: req.user._id,
  });

  sendResponse(res, 201, 'Course created successfully', { course });
});

// ─── GET /api/courses ─────────────────────────────────────────────────────────
exports.getAllCourses = asyncHandler(async (req, res, next) => {
  const { category, level, isPublished, page = 1, limit = 10, search } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (level) filter.level = level;
  if (isPublished !== undefined) filter.isPublished = isPublished === 'true';
  if (search) filter.title = { $regex: search, $options: 'i' };

  // Students see only published + assigned courses
  if (req.user.role === 'student') {
    filter.isPublished = true;
    filter._id = { $in: req.user.assignedCourses };
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [courses, total] = await Promise.all([
    Course.find(filter)
      .select('-modules')
      .populate('createdBy', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit)),
    Course.countDocuments(filter),
  ]);

  sendResponse(res, 200, 'Courses fetched', { courses }, { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
});

// ─── GET /api/courses/:id ─────────────────────────────────────────────────────
exports.getCourse = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Course ID');

  const course = await Course.findById(req.params.id).populate('createdBy', 'name email');
  if (!course) return next(new AppError('Course not found.', 404));

  // Students can only access published + assigned courses
  if (req.user.role === 'student') {
    const isAssigned = req.user.assignedCourses.some(
      (id) => id.toString() === course._id.toString()
    );
    if (!isAssigned || !course.isPublished) {
      return next(new AppError('You are not enrolled in this course.', 403));
    }
  }

  sendResponse(res, 200, 'Course fetched', { course });
});

// ─── PUT /api/courses/:id ─────────────────────────────────────────────────────
exports.updateCourse = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Course ID');

  const allowed = ['title', 'description', 'category', 'level', 'isPublished', 'thumbnail'];
  const update = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) update[field] = req.body[field];
  });

  const course = await Course.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });
  if (!course) return next(new AppError('Course not found.', 404));

  sendResponse(res, 200, 'Course updated', { course });
});

// ─── DELETE /api/courses/:id ──────────────────────────────────────────────────
exports.deleteCourse = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Course ID');

  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return next(new AppError('Course not found.', 404));

  await Progress.deleteMany({ courseId: req.params.id });

  sendResponse(res, 200, 'Course deleted successfully', null);
});

// ─── POST /api/courses/:id/modules ───────────────────────────────────────────
exports.addModule = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Course ID');

  const course = await Course.findById(req.params.id);
  if (!course) return next(new AppError('Course not found.', 404));

  const { title, description, order, isLocked } = req.body;
  // Push without _id — Mongoose auto-generates it
  course.modules.push({
    title,
    description: description || '',
    order: order || course.modules.length + 1,
    isLocked: isLocked || false,
    lessons: [],
  });

  await course.save();
  const newModule = course.modules[course.modules.length - 1];

  sendResponse(res, 201, 'Module added', { module: newModule, course });
});

// ─── PUT /api/courses/:id/modules/:moduleId ───────────────────────────────────
exports.updateModule = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Course ID');
  validateObjectId(req.params.moduleId, 'Module ID');

  const course = await Course.findById(req.params.id);
  if (!course) return next(new AppError('Course not found.', 404));

  const mod = course.modules.id(req.params.moduleId);
  if (!mod) return next(new AppError('Module not found.', 404));

  const { title, description, order, isLocked } = req.body;
  if (title !== undefined) mod.title = title;
  if (description !== undefined) mod.description = description;
  if (order !== undefined) mod.order = order;
  if (isLocked !== undefined) mod.isLocked = isLocked;

  await course.save();
  sendResponse(res, 200, 'Module updated', { module: mod });
});

// ─── DELETE /api/courses/:id/modules/:moduleId ────────────────────────────────
exports.deleteModule = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Course ID');
  validateObjectId(req.params.moduleId, 'Module ID');

  const course = await Course.findById(req.params.id);
  if (!course) return next(new AppError('Course not found.', 404));

  const mod = course.modules.id(req.params.moduleId);
  if (!mod) return next(new AppError('Module not found.', 404));

  mod.deleteOne();
  await course.save();

  sendResponse(res, 200, 'Module deleted', null);
});

// ─── POST /api/courses/:id/modules/:moduleId/lessons ─────────────────────────
exports.addLesson = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Course ID');
  validateObjectId(req.params.moduleId, 'Module ID');

  const course = await Course.findById(req.params.id);
  if (!course) return next(new AppError('Course not found.', 404));

  const mod = course.modules.id(req.params.moduleId);
  if (!mod) return next(new AppError('Module not found.', 404));

  const { title, type, content, description, duration, order, isPreview } = req.body;

  // Push without _id — Mongoose auto-generates it
  mod.lessons.push({
    title,
    type,
    content: content || '',
    description: description || '',
    duration: duration || 0,
    order: order || mod.lessons.length + 1,
    isPreview: isPreview || false,
  });

  await course.save();
  const newLesson = mod.lessons[mod.lessons.length - 1];

  sendResponse(res, 201, 'Lesson added', { lesson: newLesson });
});

// ─── PUT /api/courses/:id/modules/:moduleId/lessons/:lessonId ────────────────
exports.updateLesson = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Course ID');
  validateObjectId(req.params.moduleId, 'Module ID');
  validateObjectId(req.params.lessonId, 'Lesson ID');

  const course = await Course.findById(req.params.id);
  if (!course) return next(new AppError('Course not found.', 404));

  const mod = course.modules.id(req.params.moduleId);
  if (!mod) return next(new AppError('Module not found.', 404));

  const lesson = mod.lessons.id(req.params.lessonId);
  if (!lesson) return next(new AppError('Lesson not found.', 404));

  const { title, type, content, description, duration, order, isPreview } = req.body;
  if (title !== undefined) lesson.title = title;
  if (type !== undefined) lesson.type = type;
  if (content !== undefined) lesson.content = content;
  if (description !== undefined) lesson.description = description;
  if (duration !== undefined) lesson.duration = duration;
  if (order !== undefined) lesson.order = order;
  if (isPreview !== undefined) lesson.isPreview = isPreview;

  await course.save();
  sendResponse(res, 200, 'Lesson updated', { lesson });
});

// ─── DELETE /api/courses/:id/modules/:moduleId/lessons/:lessonId ─────────────
exports.deleteLesson = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Course ID');
  validateObjectId(req.params.moduleId, 'Module ID');
  validateObjectId(req.params.lessonId, 'Lesson ID');

  const course = await Course.findById(req.params.id);
  if (!course) return next(new AppError('Course not found.', 404));

  const mod = course.modules.id(req.params.moduleId);
  if (!mod) return next(new AppError('Module not found.', 404));

  const lesson = mod.lessons.id(req.params.lessonId);
  if (!lesson) return next(new AppError('Lesson not found.', 404));

  lesson.deleteOne();
  await course.save();

  sendResponse(res, 200, 'Lesson deleted', null);
});

// ─── POST /api/courses/:id/assign ─────────────────────────────────────────────
exports.assignCourse = asyncHandler(async (req, res, next) => {
  validateObjectId(req.params.id, 'Course ID');

  const { studentIds } = req.body;
  if (!Array.isArray(studentIds) || studentIds.length === 0) {
    return next(new AppError('Provide an array of studentIds.', 400));
  }

  const User = require('../models/User');
  await User.updateMany(
    { _id: { $in: studentIds }, role: 'student' },
    { $addToSet: { assignedCourses: req.params.id } }
  );

  // Create progress docs for each student
  const progressOps = studentIds.map((sid) => ({
    updateOne: {
      filter: { studentId: sid, courseId: req.params.id },
      update: { $setOnInsert: { studentId: sid, courseId: req.params.id } },
      upsert: true,
    },
  }));
  await Progress.bulkWrite(progressOps);

  sendResponse(res, 200, 'Course assigned to students', null);
});
