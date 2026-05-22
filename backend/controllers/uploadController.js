const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const sendResponse = require('../utils/sendResponse');

// ─── POST /api/upload/thumbnail ───────────────────────────────────────────────
exports.uploadThumbnail = asyncHandler(async (req, res, next) => {
  if (!req.body.thumbnail) {
    return next(new AppError('No file uploaded or upload failed.', 400));
  }
  sendResponse(res, 200, 'Thumbnail uploaded', { url: req.body.thumbnail });
});

// ─── POST /api/upload/video ───────────────────────────────────────────────────
exports.uploadVideo = asyncHandler(async (req, res, next) => {
  if (!req.body.content) {
    return next(new AppError('No video uploaded or upload failed.', 400));
  }
  sendResponse(res, 200, 'Video uploaded', {
    url: req.body.content,
    duration: req.body.duration || 0,
  });
});

// ─── POST /api/upload/pdf ─────────────────────────────────────────────────────
exports.uploadPDF = asyncHandler(async (req, res, next) => {
  if (!req.body.content) {
    return next(new AppError('No PDF uploaded or upload failed.', 400));
  }
  sendResponse(res, 200, 'PDF uploaded', { url: req.body.content });
});

// ─── POST /api/upload/avatar ──────────────────────────────────────────────────
exports.uploadAvatar = asyncHandler(async (req, res, next) => {
  if (!req.body.avatar) {
    return next(new AppError('No avatar uploaded or upload failed.', 400));
  }
  const User = require('../models/User');
  await User.findByIdAndUpdate(req.user._id, { avatar: req.body.avatar });
  sendResponse(res, 200, 'Avatar uploaded', { url: req.body.avatar });
});
