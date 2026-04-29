// Run: node seeder.js
// This creates demo users and sample courses for testing

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Course = require('./models/Course');
const Progress = require('./models/Progress');
const Quiz = require('./models/Quiz');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/learnify';

const seedData = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB...');

  // Clear existing data
  await User.deleteMany({});
  await Course.deleteMany({});
  await Progress.deleteMany({});
  await Quiz.deleteMany({});
  console.log('Cleared existing data...');

  // Create users
  const adminPass = await bcrypt.hash('password123', 12);
  const admin = await User.create({ name: 'Admin User', email: 'admin@learnify.com', password: adminPass, role: 'admin', isVerified: true });

  const instructorPass = await bcrypt.hash('password123', 12);
  const instructor = await User.create({
    name: 'Dr. Sarah Chen', email: 'instructor@demo.com', password: instructorPass, role: 'instructor', isVerified: true,
    bio: 'Senior Software Engineer with 10+ years experience. Former Google engineer.',
    subscription: { plan: 'pro' }
  });

  const studentPass = await bcrypt.hash('password123', 12);
  const student = await User.create({
    name: 'John Learner', email: 'student@demo.com', password: studentPass, role: 'student', isVerified: true,
    bio: 'Aspiring full-stack developer',
    behavior: { viewedCategories: [{ category: 'Web Development', count: 5 }, { category: 'AI/ML', count: 2 }] },
    subscription: { plan: 'free' }
  });

  console.log('Created users...');

  // Create courses
  const courses = await Course.insertMany([
    {
      title: 'Complete React Development Bootcamp 2024',
      slug: 'complete-react-development-bootcamp-2024',
      shortDescription: 'Master React from zero to hero with hooks, Redux, and real projects',
      description: 'Learn React.js in this comprehensive bootcamp. Cover hooks, context API, Redux toolkit, React Query, testing with Jest, and deploy real-world applications. Includes 5 complete projects.',
      instructor: instructor._id,
      category: 'Web Development',
      level: 'beginner',
      price: 49.99,
      originalPrice: 199.99,
      isFree: false,
      isPublished: true,
      totalEnrolled: 12450,
      rating: 4.8,
      totalReviews: 1820,
      tags: ['react', 'javascript', 'frontend', 'hooks'],
      objectives: ['Build 5 real-world React projects', 'Master React Hooks', 'State management with Redux', 'REST API integration', 'Deploy to production'],
      requirements: ['Basic JavaScript knowledge', 'HTML/CSS fundamentals'],
      sections: [
        {
          title: 'Getting Started with React', order: 1,
          lessons: [
            { title: 'Introduction & Course Overview', description: 'What we will build', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 600, order: 1, isFree: true },
            { title: 'Setting Up Development Environment', description: 'Node, npm, VS Code', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 900, order: 2, isFree: true },
            { title: 'Your First React Component', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 1200, order: 3 },
          ]
        },
        {
          title: 'React Hooks Deep Dive', order: 2,
          lessons: [
            { title: 'useState and useEffect', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 1500, order: 1 },
            { title: 'useContext and Custom Hooks', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 1800, order: 2 },
            { title: 'useMemo and useCallback', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 1200, order: 3 },
          ]
        },
      ]
    },
    {
      title: 'Machine Learning with Python: A-Z Guide',
      slug: 'machine-learning-python-az-guide',
      shortDescription: 'From linear regression to neural networks — all the fundamentals',
      description: 'Master machine learning with Python. Covers scikit-learn, pandas, numpy, matplotlib, and deep learning with TensorFlow. Real datasets and Kaggle competitions included.',
      instructor: instructor._id,
      category: 'AI/ML',
      level: 'intermediate',
      price: 59.99,
      isFree: false,
      isPublished: true,
      totalEnrolled: 8320,
      rating: 4.7,
      totalReviews: 943,
      tags: ['python', 'ml', 'tensorflow', 'scikit-learn'],
      objectives: ['Understand core ML algorithms', 'Work with real datasets', 'Build neural networks', 'Deploy ML models'],
      requirements: ['Python basics', 'Basic statistics knowledge'],
      sections: [
        {
          title: 'ML Fundamentals', order: 1,
          lessons: [
            { title: 'What is Machine Learning?', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 900, order: 1, isFree: true },
            { title: 'Python for Data Science', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 1800, order: 2 },
          ]
        }
      ]
    },
    {
      title: 'Node.js & Express: Backend Mastery',
      slug: 'nodejs-express-backend-mastery',
      shortDescription: 'Build scalable REST APIs with Node.js, Express, and MongoDB',
      description: 'Master backend development with Node.js and Express. Authentication with JWT, file uploads, real-time with Socket.io, testing with Jest, and deployment to AWS.',
      instructor: instructor._id,
      category: 'Web Development',
      level: 'intermediate',
      price: 44.99,
      isFree: false,
      isPublished: true,
      totalEnrolled: 6100,
      rating: 4.6,
      totalReviews: 712,
      tags: ['nodejs', 'express', 'backend', 'api'],
      objectives: ['Build REST APIs', 'JWT Authentication', 'MongoDB integration', 'Deploy to production'],
      requirements: ['JavaScript fundamentals', 'Basic web concepts'],
      sections: [
        {
          title: 'Node.js Fundamentals', order: 1,
          lessons: [
            { title: 'Introduction to Node.js', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 720, order: 1, isFree: true },
            { title: 'Modules and NPM', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 1200, order: 2 },
          ]
        }
      ]
    },
    {
      title: 'Complete Python Bootcamp',
      slug: 'complete-python-bootcamp',
      shortDescription: 'Zero to hero Python programming for beginners',
      description: 'Learn Python from scratch. Variables, data structures, OOP, file I/O, APIs, automation, and intro to data science. Perfect for beginners.',
      instructor: instructor._id,
      category: 'Data Science',
      level: 'beginner',
      price: 0,
      isFree: true,
      isPublished: true,
      totalEnrolled: 24000,
      rating: 4.9,
      totalReviews: 3210,
      tags: ['python', 'programming', 'beginner'],
      sections: [
        {
          title: 'Python Basics', order: 1,
          lessons: [
            { title: 'Getting Started with Python', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 600, order: 1, isFree: true },
            { title: 'Variables and Data Types', videoUrl: 'https://www.youtube.com/watch?v=dGcsHMXbSOA', duration: 900, order: 2, isFree: true },
          ]
        }
      ]
    },
  ]);

  console.log(`Created ${courses.length} courses...`);

  // Enroll student
  await User.findByIdAndUpdate(student._id, { enrolledCourses: [courses[0]._id, courses[3]._id] });
  await User.findByIdAndUpdate(instructor._id, { createdCourses: courses.map(c => c._id) });

  // Create progress
  await Progress.create({
    user: student._id, course: courses[0]._id,
    completedLessons: [courses[0].sections[0].lessons[0]._id, courses[0].sections[0].lessons[1]._id],
    progressPercentage: 33, watchTime: 3600, lastWatched: new Date()
  });

  // Create sample quiz
  await Quiz.create({
    title: 'React Fundamentals Quiz',
    course: courses[0]._id,
    passingScore: 70,
    timeLimit: 10,
    questions: [
      {
        question: 'What hook is used to manage state in React functional components?',
        type: 'mcq',
        options: [{ text: 'useEffect', isCorrect: false }, { text: 'useState', isCorrect: true }, { text: 'useContext', isCorrect: false }, { text: 'useReducer', isCorrect: false }],
        explanation: 'useState is the primary hook for managing local state in functional components.',
        points: 1
      },
      {
        question: 'Which hook is used for side effects in React?',
        type: 'mcq',
        options: [{ text: 'useState', isCorrect: false }, { text: 'useMemo', isCorrect: false }, { text: 'useEffect', isCorrect: true }, { text: 'useRef', isCorrect: false }],
        explanation: 'useEffect runs after every render and is used for side effects like API calls.',
        points: 1
      },
      {
        question: 'What does JSX stand for?',
        type: 'mcq',
        options: [{ text: 'JavaScript XML', isCorrect: true }, { text: 'Java Syntax Extension', isCorrect: false }, { text: 'JavaScript Extension', isCorrect: false }, { text: 'JSON XML', isCorrect: false }],
        explanation: 'JSX stands for JavaScript XML, a syntax extension for writing HTML-like code in JS.',
        points: 1
      },
    ]
  });

  console.log('Created quiz...');
  console.log('\n✅ Database seeded successfully!\n');
  console.log('Demo Accounts:');
  console.log('  Admin:      admin@learnify.com / password123');
  console.log('  Instructor: instructor@demo.com / password123');
  console.log('  Student:    student@demo.com / password123\n');

  process.exit(0);
};

seedData().catch(err => { console.error('Seeder error:', err); process.exit(1); });
