const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  videoUrl: String,
  videoPublicId: String,
  duration: { type: Number, default: 0 }, // in seconds
  resources: [{ title: String, url: String, type: String }],
  order: { type: Number, required: true },
  isFree: { type: Boolean, default: false }
});

const sectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  lessons: [lessonSchema],
  order: { type: Number, required: true }
});

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: String,
  createdAt: { type: Date, default: Date.now }
});

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  shortDescription: String,
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  thumbnail: { type: String, default: '' },
  thumbnailPublicId: String,
  previewVideo: String,
  category: { type: String, required: true },
  subcategory: String,
  tags: [String],
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  language: { type: String, default: 'English' },
  price: { type: Number, default: 0 },
  originalPrice: Number,
  isFree: { type: Boolean, default: false },
  sections: [sectionSchema],
  reviews: [reviewSchema],
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  totalEnrolled: { type: Number, default: 0 },
  totalDuration: { type: Number, default: 0 },
  totalLessons: { type: Number, default: 0 },
  requirements: [String],
  objectives: [String],
  isPublished: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  aiSummary: String, // AI-generated course summary
  aiKeywords: [String] // AI-extracted keywords for recommendations
}, { timestamps: true });

// Auto-generate slug
courseSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
  }
  // Update totals
  let totalDuration = 0;
  let totalLessons = 0;
  this.sections.forEach(section => {
    section.lessons.forEach(lesson => {
      totalDuration += lesson.duration || 0;
      totalLessons++;
    });
  });
  this.totalDuration = totalDuration;
  this.totalLessons = totalLessons;
  next();
});

module.exports = mongoose.model('Course', courseSchema);
