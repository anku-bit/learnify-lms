// analyticsRoutes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('express-async-handler');
const Course = require('../models/Course');
const User = require('../models/User');
const Progress = require('../models/Progress');

router.get('/admin', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const [totalUsers, totalCourses, totalEnrollments] = await Promise.all([
    User.countDocuments(),
    Course.countDocuments({ isPublished: true }),
    Progress.countDocuments()
  ]);
  const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt');
  res.json({ success: true, stats: { totalUsers, totalCourses, totalEnrollments }, recentUsers });
}));

router.get('/instructor', protect, authorize('instructor', 'admin'), asyncHandler(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id });
  const totalEnrolled = courses.reduce((acc, c) => acc + c.totalEnrolled, 0);
  const avgRating = courses.length
    ? (courses.reduce((acc, c) => acc + c.rating, 0) / courses.length).toFixed(1)
    : 0;
  res.json({ success: true, stats: { totalCourses: courses.length, totalEnrolled, avgRating }, courses });
}));

module.exports = router;
