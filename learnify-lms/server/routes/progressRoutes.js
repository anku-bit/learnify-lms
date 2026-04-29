// progressRoutes.js
const express = require('express');
const router = express.Router();
const { updateProgress, getCourseProgress, getDashboardProgress, addNote } = require('../controllers/progressController');
const { protect } = require('../middleware/auth');

router.post('/update', protect, updateProgress);
router.get('/dashboard', protect, getDashboardProgress);
router.get('/:courseId', protect, getCourseProgress);
router.post('/note', protect, addNote);

module.exports = router;
