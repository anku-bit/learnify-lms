const asyncHandler = require('express-async-handler');
const OpenAI = require('openai');
const Course = require('../models/Course');
const User = require('../models/User');
const Progress = require('../models/Progress');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// @desc AI Course Recommendations
exports.getRecommendations = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('enrolledCourses', 'category tags level');

  const enrolledCategories = user.enrolledCourses.map(c => c.category);
  const viewedCategories = user.behavior?.viewedCategories?.map(v => v.category) || [];
  const allCategories = [...new Set([...enrolledCategories, ...viewedCategories])];

  // Rule-based + AI hybrid recommendations
  let recommendedCourses = [];

  if (allCategories.length > 0) {
    recommendedCourses = await Course.find({
      isPublished: true,
      category: { $in: allCategories },
      _id: { $nin: user.enrolledCourses.map(c => c._id) }
    }).populate('instructor', 'name avatar').limit(6);
  }

  // Fill with popular courses if not enough
  if (recommendedCourses.length < 6) {
    const popular = await Course.find({
      isPublished: true,
      _id: { $nin: [...user.enrolledCourses.map(c => c._id), ...recommendedCourses.map(c => c._id)] }
    }).sort({ totalEnrolled: -1 }).populate('instructor', 'name avatar').limit(6 - recommendedCourses.length);
    recommendedCourses = [...recommendedCourses, ...popular];
  }

  // AI explanation for recommendations
  let aiExplanation = '';
  if (process.env.OPENAI_API_KEY && allCategories.length > 0) {
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{
          role: 'user',
          content: `Based on a learner interested in ${allCategories.join(', ')}, give a 1-sentence personalized recommendation message. Be encouraging and specific.`
        }],
        max_tokens: 100
      });
      aiExplanation = completion.choices[0].message.content;
    } catch {}
  }

  res.json({ success: true, courses: recommendedCourses, explanation: aiExplanation });
});

// @desc AI Doubt Solver (Chat)
exports.solveDoubt = asyncHandler(async (req, res) => {
  const { question, courseContext, conversationHistory = [] } = req.body;

  if (!process.env.OPENAI_API_KEY) {
    return res.json({
      success: true,
      answer: 'AI service not configured. Please add your OpenAI API key to use this feature.',
      isAI: false
    });
  }

  const systemPrompt = `You are an expert AI tutor for an online learning platform called Learnify. 
You help students understand concepts clearly and concisely.
${courseContext ? `Current course context: ${courseContext}` : ''}
Provide clear, structured explanations. Use examples when helpful. 
Format code examples with proper markdown. Be encouraging and supportive.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.slice(-10), // Keep last 10 messages for context
    { role: 'user', content: question }
  ];

  const completion = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages,
    max_tokens: 800,
    temperature: 0.7
  });

  res.json({
    success: true,
    answer: completion.choices[0].message.content,
    isAI: true,
    usage: completion.usage
  });
});

// @desc AI Quiz Generator
exports.generateQuiz = asyncHandler(async (req, res) => {
  const { topic, difficulty = 'intermediate', count = 5 } = req.body;

  if (!process.env.OPENAI_API_KEY) {
    return res.status(400).json({ message: 'OpenAI API key not configured' });
  }

  const completion = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{
      role: 'user',
      content: `Generate ${count} multiple choice questions about "${topic}" at ${difficulty} level.
Return ONLY a valid JSON array with this exact structure:
[{
  "question": "...",
  "options": [{"text": "...", "isCorrect": false}, {"text": "...", "isCorrect": true}, ...],
  "explanation": "...",
  "points": 1
}]
Make exactly one option isCorrect: true per question.`
    }],
    max_tokens: 2000,
    temperature: 0.8
  });

  let questions;
  try {
    const text = completion.choices[0].message.content.replace(/```json|```/g, '').trim();
    questions = JSON.parse(text);
  } catch {
    return res.status(500).json({ message: 'Failed to parse AI response' });
  }

  res.json({ success: true, questions, isAIGenerated: true });
});

// @desc AI Course Summary Generator
exports.generateCourseSummary = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  if (!process.env.OPENAI_API_KEY) {
    return res.json({ success: true, summary: course.description });
  }

  const lessonTitles = course.sections.flatMap(s => s.lessons.map(l => l.title)).join(', ');
  const completion = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{
      role: 'user',
      content: `Create a compelling 3-sentence summary for a course titled "${course.title}" covering: ${lessonTitles}. Make it engaging and highlight key skills students will gain.`
    }],
    max_tokens: 200
  });

  const summary = completion.choices[0].message.content;
  await Course.findByIdAndUpdate(courseId, { aiSummary: summary });

  res.json({ success: true, summary });
});

// @desc AI Learning Path Generator
exports.generateLearningPath = asyncHandler(async (req, res) => {
  const { goal, currentLevel = 'beginner' } = req.body;

  const allCourses = await Course.find({ isPublished: true }).select('title category level tags').limit(50);

  if (!process.env.OPENAI_API_KEY) {
    const path = allCourses.filter(c => c.level === currentLevel).slice(0, 5);
    return res.json({ success: true, path, steps: [] });
  }

  const courseList = allCourses.map(c => `${c._id}: ${c.title} (${c.level}, ${c.category})`).join('\n');

  const completion = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{
      role: 'user',
      content: `A student wants to: "${goal}". Current level: ${currentLevel}.
Available courses:\n${courseList}

Suggest a learning path. Return JSON: {"steps": [{"description": "...", "courseId": "..." or null, "week": 1}], "totalWeeks": N, "summary": "..."}`
    }],
    max_tokens: 800
  });

  let pathData;
  try {
    const text = completion.choices[0].message.content.replace(/```json|```/g, '').trim();
    pathData = JSON.parse(text);
  } catch {
    pathData = { steps: [], totalWeeks: 0, summary: 'Unable to generate path' };
  }

  res.json({ success: true, ...pathData });
});

// @desc Smart Analytics - Learning Insights
exports.getLearningInsights = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const progresses = await Progress.find({ user: userId }).populate('course', 'title category level');

  const stats = {
    totalCourses: progresses.length,
    completedCourses: progresses.filter(p => p.isCompleted).length,
    totalWatchTime: progresses.reduce((acc, p) => acc + (p.watchTime || 0), 0),
    avgProgress: progresses.length
      ? Math.round(progresses.reduce((acc, p) => acc + p.progressPercentage, 0) / progresses.length)
      : 0,
    categoryBreakdown: {},
    weeklyActivity: Array(7).fill(0)
  };

  progresses.forEach(p => {
    if (p.course?.category) {
      stats.categoryBreakdown[p.course.category] = (stats.categoryBreakdown[p.course.category] || 0) + 1;
    }
  });

  // AI insights
  let insights = [];
  if (process.env.OPENAI_API_KEY && progresses.length > 0) {
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{
          role: 'user',
          content: `A learner has: ${stats.completedCourses} completed courses, ${Math.round(stats.totalWatchTime / 60)} hours watched, ${stats.avgProgress}% average progress. Top categories: ${Object.keys(stats.categoryBreakdown).join(', ')}.
Give 3 specific, actionable learning insights as a JSON array: [{"icon": "🎯", "title": "...", "description": "..."}]`
        }],
        max_tokens: 400
      });
      const text = completion.choices[0].message.content.replace(/```json|```/g, '').trim();
      insights = JSON.parse(text);
    } catch {
      insights = [
        { icon: '📈', title: 'Keep Going!', description: 'You\'re making great progress on your learning journey.' }
      ];
    }
  }

  res.json({ success: true, stats, insights });
});
