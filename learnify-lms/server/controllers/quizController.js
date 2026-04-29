const asyncHandler = require('express-async-handler');
const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');

exports.createQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.create({ ...req.body });
  res.status(201).json({ success: true, quiz });
});

exports.getQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
  // Hide correct answers
  const sanitized = {
    ...quiz.toObject(),
    questions: quiz.questions.map(q => ({
      ...q.toObject(),
      options: q.options.map(o => ({ text: o.text, _id: o._id }))
    }))
  };
  res.json({ success: true, quiz: sanitized });
});

exports.submitQuiz = asyncHandler(async (req, res) => {
  const { answers } = req.body;
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

  let correct = 0;
  const results = quiz.questions.map((q, i) => {
    const userAnswer = answers[i];
    const correctOption = q.options.find(o => o.isCorrect);
    const isCorrect = userAnswer === correctOption?._id?.toString() || userAnswer === correctOption?.text;
    if (isCorrect) correct++;
    return {
      question: q.question,
      userAnswer,
      correctAnswer: correctOption?.text,
      isCorrect,
      explanation: q.explanation
    };
  });

  const score = Math.round((correct / quiz.questions.length) * 100);
  const passed = score >= quiz.passingScore;

  // Update progress
  if (req.user) {
    await Progress.findOneAndUpdate(
      { user: req.user._id, course: quiz.course },
      {
        $push: {
          quizScores: {
            quiz: quiz._id, score, passed,
            attempts: 1, completedAt: new Date()
          }
        }
      }
    );
  }

  res.json({ success: true, score, passed, correct, total: quiz.questions.length, results });
});

exports.getCourseQuizzes = asyncHandler(async (req, res) => {
  const quizzes = await Quiz.find({ course: req.params.courseId }).select('-questions.options.isCorrect');
  res.json({ success: true, quizzes });
});
