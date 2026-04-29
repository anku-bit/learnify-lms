const express = require('express');
const router = express.Router();
const { getRecommendations, solveDoubt, generateQuiz, generateCourseSummary, generateLearningPath, getLearningInsights } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.get('/recommendations', protect, getRecommendations);
router.post('/doubt', protect, solveDoubt);
router.post('/generate-quiz', protect, generateQuiz);
router.get('/summary/:courseId', generateCourseSummary);
router.post('/learning-path', protect, generateLearningPath);
router.get('/insights', protect, getLearningInsights);

module.exports = router;
