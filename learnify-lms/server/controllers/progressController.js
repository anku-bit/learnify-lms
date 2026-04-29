const asyncHandler = require('express-async-handler');
const Progress = require('../models/Progress');
const Course = require('../models/Course');
const User = require('../models/User');
const Certificate = require('../models/Certificate');

// @desc Update lesson progress
exports.updateProgress = asyncHandler(async (req, res) => {
  const { courseId, lessonId, watchTime, completed } = req.body;

  let progress = await Progress.findOne({ user: req.user._id, course: courseId });
  if (!progress) {
    progress = await Progress.create({ user: req.user._id, course: courseId });
  }

  if (completed && !progress.completedLessons.includes(lessonId)) {
    progress.completedLessons.push(lessonId);
  }

  progress.currentLesson = lessonId;
  progress.lastWatched = Date.now();
  if (watchTime) progress.watchTime = (progress.watchTime || 0) + watchTime;

  // Calculate percentage
  const course = await Course.findById(courseId);
  if (course) {
    const totalLessons = course.sections.reduce((acc, s) => acc + s.lessons.length, 0);
    progress.progressPercentage = totalLessons > 0
      ? Math.round((progress.completedLessons.length / totalLessons) * 100)
      : 0;

    if (progress.progressPercentage >= 100 && !progress.isCompleted) {
      progress.isCompleted = true;
      progress.completedAt = Date.now();
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { completedCourses: courseId } });
    }
  }

  await progress.save();
  await User.findByIdAndUpdate(req.user._id, {
    lastActive: Date.now(),
    $inc: { totalWatchTime: watchTime || 0 }
  });

  res.json({ success: true, progress });
});

// @desc Get course progress
exports.getCourseProgress = asyncHandler(async (req, res) => {
  const progress = await Progress.findOne({
    user: req.user._id,
    course: req.params.courseId
  });
  res.json({ success: true, progress });
});

// @desc Get all progress for dashboard
exports.getDashboardProgress = asyncHandler(async (req, res) => {
  const progresses = await Progress.find({ user: req.user._id })
    .populate('course', 'title thumbnail totalLessons category')
    .sort({ lastWatched: -1 });

  const stats = {
    totalEnrolled: progresses.length,
    completed: progresses.filter(p => p.isCompleted).length,
    inProgress: progresses.filter(p => p.progressPercentage > 0 && !p.isCompleted).length,
    totalWatchTime: progresses.reduce((acc, p) => acc + (p.watchTime || 0), 0)
  };

  res.json({ success: true, progresses, stats });
});

// @desc Add note
exports.addNote = asyncHandler(async (req, res) => {
  const { courseId, lessonId, timestamp, content } = req.body;
  await Progress.findOneAndUpdate(
    { user: req.user._id, course: courseId },
    { $push: { notes: { lessonId, timestamp, content } } }
  );
  res.json({ success: true, message: 'Note added' });
});
