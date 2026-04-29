const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { generateToken } = require('../utils/generateToken');

// @desc Register user
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: 'User already exists' });

  const allowedRoles = ['student', 'instructor'];
  const userRole = allowedRoles.includes(role) ? role : 'student';

  const user = await User.create({ name, email, password, role: userRole });
  res.status(201).json({
    success: true,
    token: generateToken(user._id, user.role),
    user
  });
});

// @desc Login user
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  user.lastActive = Date.now();
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    token: generateToken(user._id, user.role),
    user: user.toJSON()
  });
});

// @desc Get current user
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('enrolledCourses', 'title thumbnail rating totalLessons')
    .populate('certificates');
  res.json({ success: true, user });
});

// @desc Update profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, preferences } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, bio, preferences },
    { new: true, runValidators: true }
  );
  res.json({ success: true, user });
});

// @desc Update password
exports.updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, token: generateToken(user._id, user.role) });
});
