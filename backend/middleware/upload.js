const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const AppError = require('../utils/AppError');

// ─── Memory storage (buffer sent to Cloudinary) ────────────────────────────
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'application/pdf',
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        `Unsupported file type: ${file.mimetype}. Allowed: images, videos, PDFs.`,
        415
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500 MB max
  },
});

// ─── Upload to Cloudinary helper ──────────────────────────────────────────────
const uploadToCloudinary = (buffer, folder, resourceType = 'auto') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `shashtra/${folder}`,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) return reject(new AppError(`Cloudinary upload failed: ${error.message}`, 500));
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};

// ─── Middleware: Upload thumbnail ─────────────────────────────────────────────
exports.uploadThumbnail = upload.single('thumbnail');

exports.processThumbnail = async (req, res, next) => {
  if (!req.file) return next();
  try {
    const result = await uploadToCloudinary(req.file.buffer, 'thumbnails', 'image');
    req.body.thumbnail = result.secure_url;
    next();
  } catch (err) {
    next(err);
  }
};

// ─── Middleware: Upload video ─────────────────────────────────────────────────
exports.uploadVideo = upload.single('video');

exports.processVideo = async (req, res, next) => {
  if (!req.file) return next();
  try {
    const result = await uploadToCloudinary(req.file.buffer, 'videos', 'video');
    req.body.content = result.secure_url;
    req.body.duration = Math.round(result.duration || 0);
    next();
  } catch (err) {
    next(err);
  }
};

// ─── Middleware: Upload PDF ───────────────────────────────────────────────────
exports.uploadPDF = upload.single('pdf');

exports.processPDF = async (req, res, next) => {
  if (!req.file) return next();
  try {
    const result = await uploadToCloudinary(req.file.buffer, 'pdfs', 'raw');
    req.body.content = result.secure_url;
    next();
  } catch (err) {
    next(err);
  }
};

// ─── Middleware: Upload avatar ────────────────────────────────────────────────
exports.uploadAvatar = upload.single('avatar');

exports.processAvatar = async (req, res, next) => {
  if (!req.file) return next();
  try {
    const result = await uploadToCloudinary(req.file.buffer, 'avatars', 'image');
    req.body.avatar = result.secure_url;
    next();
  } catch (err) {
    next(err);
  }
};
