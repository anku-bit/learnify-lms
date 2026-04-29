const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  completedLessons: [{ type: mongoose.Schema.Types.ObjectId }],
  currentLesson: { type: mongoose.Schema.Types.ObjectId },
  currentSection: { type: mongoose.Schema.Types.ObjectId },
  progressPercentage: { type: Number, default: 0 },
  watchTime: { type: Number, default: 0 }, // total seconds
  lastWatched: { type: Date, default: Date.now },
  isCompleted: { type: Boolean, default: false },
  completedAt: Date,
  quizScores: [{
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' },
    score: Number,
    attempts: Number,
    passed: Boolean,
    completedAt: Date
  }],
  notes: [{
    lessonId: mongoose.Schema.Types.ObjectId,
    timestamp: Number,
    content: String,
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

progressSchema.index({ user: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
