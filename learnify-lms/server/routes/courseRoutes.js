const express = require('express');
const router = express.Router();
const {
  getCourses, getCourse, createCourse, updateCourse,
  uploadVideo, enrollCourse, addReview, getInstructorCourses, deleteCourse
} = require('../controllers/courseController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/', optionalAuth, getCourses);
router.get('/instructor/my-courses', protect, authorize('instructor', 'admin'), getInstructorCourses);
router.get('/:id', optionalAuth, getCourse);
router.post('/', protect, authorize('instructor', 'admin'), upload.fields([{ name: 'thumbnail', maxCount: 1 }]), createCourse);
router.put('/:id', protect, authorize('instructor', 'admin'), upload.fields([{ name: 'thumbnail', maxCount: 1 }]), updateCourse);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteCourse);
router.post('/:id/enroll', protect, enrollCourse);
router.post('/:id/review', protect, addReview);
router.post('/upload-video', protect, authorize('instructor', 'admin'), upload.single('video'), uploadVideo);

module.exports = router;
