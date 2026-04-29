// userRoutes.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('express-async-handler');
const { upload, uploadToCloudinary } = require('../middleware/upload');

router.get('/all', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const users = await User.find().select('-password');
  res.json({ success: true, users });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('name avatar bio createdCourses').populate('createdCourses', 'title thumbnail rating');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ success: true, user });
}));

router.put('/avatar', protect, upload.single('avatar'), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const result = await uploadToCloudinary(req.file.buffer, { folder: 'learnify/avatars', resource_type: 'image' });
  await User.findByIdAndUpdate(req.user._id, { avatar: result.secure_url });
  res.json({ success: true, avatar: result.secure_url });
}));

module.exports = router;
