const asyncHandler = require('express-async-handler');
const Course = require('../models/Course');
const User = require('../models/User');
const Progress = require('../models/Progress');
const { uploadToCloudinary, deleteFromCloudinary } = require('../middleware/upload');

// @desc Get all courses (with filters)
exports.getCourses = asyncHandler(async (req, res) => {
  const { category, level, search, sort, page = 1, limit = 12, free } = req.query;
  const query = { isPublished: true };

  if (category) query.category = category;
  if (level) query.level = level;
  if (free === 'true') query.isFree = true;
  if (search) query.$text = { $search: search };

  const sortOptions = {
    popular: { totalEnrolled: -1 },
    rating: { rating: -1 },
    newest: { createdAt: -1 },
    price_low: { price: 1 },
    price_high: { price: -1 }
  };

  const courses = await Course.find(query)
    .populate('instructor', 'name avatar bio')
    .sort(sortOptions[sort] || { createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .select('-sections.lessons.videoUrl'); // Don't expose video URLs

  const total = await Course.countDocuments(query);

  res.json({ success: true, courses, total, pages: Math.ceil(total / limit), page: Number(page) });
});

// @desc Get single course
exports.getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findOne({ $or: [{ _id: req.params.id }, { slug: req.params.id }] })
    .populate('instructor', 'name avatar bio createdCourses')
    .populate('reviews.user', 'name avatar');

  if (!course) return res.status(404).json({ message: 'Course not found' });

  // Check if user is enrolled - if yes, include video URLs
  let isEnrolled = false;
  if (req.user) {
    isEnrolled = req.user.enrolledCourses.includes(course._id);
  }

  if (!isEnrolled) {
    course.sections = course.sections.map(s => ({
      ...s.toObject(),
      lessons: s.lessons.map(l => ({ ...l.toObject(), videoUrl: l.isFree ? l.videoUrl : undefined }))
    }));
  }

  res.json({ success: true, course, isEnrolled });
});

// @desc Create course
exports.createCourse = asyncHandler(async (req, res) => {
  const courseData = { ...req.body, instructor: req.user._id };

  if (req.files?.thumbnail) {
    const result = await uploadToCloudinary(req.files.thumbnail[0].buffer, {
      folder: 'learnify/thumbnails', resource_type: 'image'
    });
    courseData.thumbnail = result.secure_url;
    courseData.thumbnailPublicId = result.public_id;
  }

  const course = await Course.create(courseData);
  await User.findByIdAndUpdate(req.user._id, { $push: { createdCourses: course._id } });

  res.status(201).json({ success: true, course });
});

// @desc Update course
exports.updateCourse = asyncHandler(async (req, res) => {
  let course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized' });
  }

  if (req.files?.thumbnail) {
    if (course.thumbnailPublicId) await deleteFromCloudinary(course.thumbnailPublicId);
    const result = await uploadToCloudinary(req.files.thumbnail[0].buffer, {
      folder: 'learnify/thumbnails', resource_type: 'image'
    });
    req.body.thumbnail = result.secure_url;
    req.body.thumbnailPublicId = result.public_id;
  }

  course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json({ success: true, course });
});

// @desc Upload lesson video
exports.uploadVideo = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No video file provided' });

  const result = await uploadToCloudinary(req.file.buffer, {
    folder: 'learnify/videos',
    resource_type: 'video',
    chunk_size: 6000000
  });

  res.json({
    success: true,
    videoUrl: result.secure_url,
    publicId: result.public_id,
    duration: result.duration || 0
  });
});

// @desc Enroll in course
exports.enrollCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  if (req.user.enrolledCourses.includes(course._id)) {
    return res.status(400).json({ message: 'Already enrolled' });
  }

  await User.findByIdAndUpdate(req.user._id, { $push: { enrolledCourses: course._id } });
  await Course.findByIdAndUpdate(course._id, { $inc: { totalEnrolled: 1 } });
  await Progress.create({ user: req.user._id, course: course._id });

  // Track behavior
  await User.findByIdAndUpdate(req.user._id, {
    $push: { 'behavior.viewedCategories': { category: course.category, count: 1 } }
  });

  res.json({ success: true, message: 'Enrolled successfully' });
});

// @desc Add review
exports.addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const alreadyReviewed = course.reviews.find(r => r.user.toString() === req.user._id.toString());
  if (alreadyReviewed) return res.status(400).json({ message: 'Already reviewed' });

  course.reviews.push({ user: req.user._id, rating, comment });
  course.totalReviews = course.reviews.length;
  course.rating = course.reviews.reduce((acc, r) => acc + r.rating, 0) / course.reviews.length;
  await course.save();

  res.json({ success: true, message: 'Review added' });
});

// @desc Get instructor courses
exports.getInstructorCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id });
  res.json({ success: true, courses });
});

// @desc Delete course
exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized' });
  }
  if (course.thumbnailPublicId) await deleteFromCloudinary(course.thumbnailPublicId);
  await course.deleteOne();
  res.json({ success: true, message: 'Course deleted' });
});
