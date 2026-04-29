// quizRoutes.js
const express = require('express');
const router = express.Router();
const { createQuiz, getQuiz, submitQuiz, getCourseQuizzes } = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('instructor', 'admin'), createQuiz);
router.get('/course/:courseId', protect, getCourseQuizzes);
router.get('/:id', protect, getQuiz);
router.post('/:id/submit', protect, submitQuiz);

module.exports = router;
