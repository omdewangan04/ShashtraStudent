const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  type: { type: String, enum: ['video', 'pdf', 'notes', 'text'], default: 'video' },
  content: { type: String, default: '' }, // URL for video/pdf, text for notes
  duration: { type: Number, default: 0 }, // in minutes
  order: { type: Number, default: 0 },
  isPreview: { type: Boolean, default: false },
}, { timestamps: true });

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  order: { type: Number, default: 0 },
  lessons: [lessonSchema],
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
  isLocked: { type: Boolean, default: false },
}, { timestamps: true });

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  shortDescription: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  category: { type: String, default: 'General' },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  tags: [{ type: String }],
  modules: [moduleSchema],
  totalDuration: { type: Number, default: 0 },
  totalLessons: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  enrolledCount: { type: Number, default: 0 },
}, { timestamps: true });

// Auto-calculate totals
courseSchema.pre('save', function(next) {
  let totalLessons = 0;
  let totalDuration = 0;
  this.modules.forEach(mod => {
    mod.lessons.forEach(lesson => {
      totalLessons++;
      totalDuration += lesson.duration || 0;
    });
  });
  this.totalLessons = totalLessons;
  this.totalDuration = totalDuration;
  next();
});

module.exports = mongoose.model('Course', courseSchema);
