const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const generateToken = require('../utils/generateToken');
const sendResponse = require('../utils/sendResponse');

// ─── POST /api/auth/register-admin ────────────────────────────────────────────
exports.registerAdmin = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existingAdmin = await User.findOne({ role: 'admin' });
  if (existingAdmin) {
    return next(new AppError('An admin account already exists. Use create-student instead.', 409));
  }

  const admin = await User.create({ name, email, password, role: 'admin' });
  const token = generateToken(admin._id);

  sendResponse(res, 201, 'Admin account created successfully', { user: admin, token });
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Email and password are required.', 400));
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Your account is deactivated. Contact admin.', 403));
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  await ActivityLog.create({ studentId: user._id, action: 'login' });

  const token = generateToken(user._id);
  const userObj = user.toJSON();

  sendResponse(res, 200, 'Login successful', { user: userObj, token });
});

// ─── POST /api/auth/create-student ────────────────────────────────────────────
exports.createStudent = asyncHandler(async (req, res, next) => {
  const { name, email, password, role } = req.body;

  const allowedRoles = ['student', 'viewer'];
  const assignedRole = role && allowedRoles.includes(role) ? role : 'student';

  const student = await User.create({
    name,
    email,
    password,
    role: assignedRole,
    createdBy: req.user._id,
  });

  sendResponse(res, 201, `${assignedRole} account created successfully`, { user: student });
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
exports.getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id).populate('assignedCourses', 'title thumbnail category level');
  sendResponse(res, 200, 'User profile fetched', { user });
});

// ─── GET /api/auth/users ──────────────────────────────────────────────────────
exports.getAllUsers = asyncHandler(async (req, res, next) => {
  const { role, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role) filter.role = role;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [users, total] = await Promise.all([
    User.find(filter).select('-password').skip(skip).limit(parseInt(limit)).sort('-createdAt'),
    User.countDocuments(filter),
  ]);

  sendResponse(res, 200, 'Users fetched', { users }, { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
});

// ─── PUT /api/auth/users/:id ──────────────────────────────────────────────────
exports.updateUser = asyncHandler(async (req, res, next) => {
  const { name, isActive, assignedCourses } = req.body;
  const update = {};
  if (name !== undefined) update.name = name;
  if (isActive !== undefined) update.isActive = isActive;
  if (assignedCourses !== undefined) update.assignedCourses = assignedCourses;

  const user = await User.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });
  if (!user) return next(new AppError('User not found.', 404));

  sendResponse(res, 200, 'User updated', { user });
});

// ─── DELETE /api/auth/users/:id ───────────────────────────────────────────────
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  sendResponse(res, 200, 'User deleted successfully', null);
});
