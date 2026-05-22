const mongoose = require('mongoose');

// ─── Lesson Sub-Schema ───────────────────────────────────────────────────────
// NOTE: Mongoose auto-generates _id for subdocuments. Never pass manual _id.
const lessonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Lesson title is required'],
      trim: true,
      maxlength: [200, 'Lesson title cannot exceed 200 characters'],
    },
    type: {
      type: String,
      enum: {
        values: ['video', 'pdf', 'text'],
        message: 'Lesson type must be video, pdf, or text',
      },
      required: [true, 'Lesson type is required'],
    },
    content: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    duration: {
      type: Number,
      default: 0,
      min: [0, 'Duration cannot be negative'],
    },
    order: {
      type: Number,
      required: [true, 'Lesson order is required'],
      min: [1, 'Order must be at least 1'],
    },
    isPreview: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// ─── Module Sub-Schema ───────────────────────────────────────────────────────
// NOTE: Mongoose auto-generates _id for subdocuments. Never pass manual _id.
const moduleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Module title is required'],
      trim: true,
      maxlength: [200, 'Module title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [1000, 'Module description cannot exceed 1000 characters'],
    },
    order: {
      type: Number,
      required: [true, 'Module order is required'],
      min: [1, 'Order must be at least 1'],
    },
    lessons: [lessonSchema],
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      default: null,
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// ─── Course Schema ────────────────────────────────────────────────────────────
const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      maxlength: [200, 'Course title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    thumbnail: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    level: {
      type: String,
      enum: {
        values: ['beginner', 'intermediate', 'advanced'],
        message: 'Level must be beginner, intermediate, or advanced',
      },
      default: 'beginner',
    },
    modules: [moduleSchema],
    totalLessons: {
      type: Number,
      default: 0,
    },
    totalDuration: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Auto-compute totalLessons and totalDuration before save
courseSchema.pre('save', function (next) {
  let lessonsCount = 0;
  let durationSum = 0;
  this.modules.forEach((mod) => {
    lessonsCount += mod.lessons.length;
    mod.lessons.forEach((lesson) => {
      durationSum += lesson.duration || 0;
    });
  });
  this.totalLessons = lessonsCount;
  this.totalDuration = durationSum;
  next();
});

module.exports = mongoose.model('Course', courseSchema);
