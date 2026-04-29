const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  type: { type: String, enum: ['mcq', 'true-false', 'short-answer'], default: 'mcq' },
  options: [{ text: String, isCorrect: Boolean }],
  correctAnswer: String, // for short-answer
  explanation: String,
  points: { type: Number, default: 1 }
});

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  section: mongoose.Schema.Types.ObjectId,
  questions: [questionSchema],
  timeLimit: { type: Number, default: 0 }, // 0 = unlimited, in minutes
  passingScore: { type: Number, default: 70 }, // percentage
  maxAttempts: { type: Number, default: 3 },
  shuffleQuestions: { type: Boolean, default: true },
  showResults: { type: Boolean, default: true },
  isAIGenerated: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);
