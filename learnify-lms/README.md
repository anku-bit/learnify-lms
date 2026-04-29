# ⚡ Learnify – AI-Powered SaaS Learning Management System

A full-featured, production-ready LMS built with MERN stack + AI integrations.

---

## 🚀 Features

### Core Features
- **JWT Authentication** – Register/Login as Student or Instructor
- **Course Management** – Create, edit, publish courses with section/lesson structure
- **Video Streaming** – Upload & stream via Cloudinary (or paste YouTube/direct URLs)
- **Progress Tracking** – Real-time lesson completion, watch time, percentage tracking
- **Quiz Engine** – MCQ quizzes with timer, scoring, review, and attempt tracking
- **Certificate Generation** – Downloadable PDF certificates with unique IDs
- **Payment Integration** – Stripe Checkout for paid courses

### 🤖 AI Features (OpenAI GPT)
- **AI Doubt Solver** – Conversational tutor chatbot (maintains context history)
- **AI Course Recommendations** – Based on user behavior & enrollment patterns
- **AI Quiz Generator** – Auto-generate quizzes from any topic/course content
- **AI Learning Insights** – Personalized analytics with actionable suggestions
- **AI Learning Path** – Generate personalized curriculum roadmaps

### 📊 Analytics
- Student progress dashboard with charts (Recharts)
- Instructor dashboard with enrollment bar charts
- Category breakdown pie chart
- Weekly activity area chart

---

## 🗂 Project Structure

```
learnify-lms/
├── server/                   # Node.js + Express backend
│   ├── controllers/          # Business logic
│   │   ├── authController.js
│   │   ├── courseController.js
│   │   ├── progressController.js
│   │   ├── quizController.js
│   │   ├── certificateController.js
│   │   └── aiController.js   # All AI features
│   ├── models/               # Mongoose schemas
│   │   ├── User.js
│   │   ├── Course.js         # Sections, Lessons, Reviews
│   │   ├── Progress.js
│   │   ├── Quiz.js
│   │   └── Certificate.js
│   ├── routes/               # Express routers
│   ├── middleware/
│   │   ├── auth.js           # JWT protect middleware
│   │   └── upload.js         # Cloudinary + Multer
│   ├── utils/
│   │   └── generateToken.js
│   ├── seeder.js             # Demo data seed script
│   └── index.js              # Entry point + Socket.IO
│
├── client/                   # React frontend
│   └── src/
│       ├── pages/
│       │   ├── Home.js           # Landing with AI recs
│       │   ├── CoursesPage.js    # Browse + filter courses
│       │   ├── CourseDetail.js   # Course info + enroll
│       │   ├── CourseLearn.js    # Video player + notes
│       │   ├── Dashboard.js      # Student dashboard
│       │   ├── InstructorDashboard.js
│       │   ├── CreateCourse.js   # 4-step course wizard
│       │   ├── AIChat.js         # AI Doubt Solver
│       │   ├── QuizPage.js       # Quiz with timer
│       │   ├── CertificatesPage.js
│       │   └── ProfilePage.js
│       ├── components/
│       │   ├── common/Navbar.js
│       │   └── course/CourseCard.js
│       ├── context/AuthContext.js
│       ├── utils/api.js          # All Axios API calls
│       └── styles/global.css     # Full design system
│
└── package.json              # Root scripts
```

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Recharts, ReactPlayer |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| AI | OpenAI GPT-3.5/4 API |
| Storage | Cloudinary (videos + images) |
| Payments | Stripe Checkout |
| Real-time | Socket.IO |
| PDF | PDFKit (certificates) |

---

## 🔧 Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Cloudinary account
- OpenAI API key
- Stripe account (optional for payments)

### 1. Clone & Install
```bash
git clone <repo-url>
cd learnify-lms
npm run install-all
```

### 2. Configure Environment
```bash
# Server
cp server/.env.example server/.env
# Edit server/.env with your keys

# Client
cp client/.env.example client/.env
# Edit client/.env
```

**Required keys in `server/.env`:**
```
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret_here
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
OPENAI_API_KEY=sk-...
```

### 3. Seed Demo Data
```bash
cd server
node seeder.js
```

**Demo accounts created:**
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@learnify.com | password123 |
| Instructor | instructor@demo.com | password123 |
| Student | student@demo.com | password123 |

### 4. Run Development
```bash
# From root directory - runs both server and client
npm run dev

# Or separately:
npm run server   # http://localhost:5000
npm run client   # http://localhost:3000
```

---

## 📡 API Endpoints

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
PUT    /api/auth/profile
PUT    /api/auth/password
```

### Courses
```
GET    /api/courses           ?category=&level=&search=&sort=&page=&limit=
GET    /api/courses/:id
POST   /api/courses           (instructor)
PUT    /api/courses/:id       (instructor)
DELETE /api/courses/:id       (instructor)
POST   /api/courses/:id/enroll
POST   /api/courses/:id/review
POST   /api/courses/upload-video  (multipart)
```

### Progress
```
POST   /api/progress/update
GET    /api/progress/dashboard
GET    /api/progress/:courseId
POST   /api/progress/note
```

### AI
```
GET    /api/ai/recommendations
POST   /api/ai/doubt           {question, courseContext, conversationHistory}
POST   /api/ai/generate-quiz   {topic, difficulty, count}
GET    /api/ai/insights
POST   /api/ai/learning-path   {goal, currentLevel}
GET    /api/ai/summary/:courseId
```

### Quiz
```
GET    /api/quiz/course/:courseId
GET    /api/quiz/:id
POST   /api/quiz/:id/submit
POST   /api/quiz              (instructor)
```

### Certificates
```
POST   /api/certificates/generate/:courseId
GET    /api/certificates/my
GET    /api/certificates/download/:id
GET    /api/certificates/verify/:certId
```

### Payments
```
POST   /api/payment/create-checkout
GET    /api/payment/verify/:sessionId
POST   /api/payment/webhook
```

---

## 🚢 Deployment

### Backend (Railway / Render / AWS)
```bash
cd server && npm install
node index.js
```

### Frontend (Vercel / Netlify)
```bash
cd client && npm run build
# Deploy /build folder
```

### Environment Variables for Production
- Set all `.env` variables in your hosting platform
- Update `CLIENT_URL` to your frontend domain
- Update `REACT_APP_API_URL` to your backend URL

---

## 🏗 Recruiter Highlights

This project demonstrates:
- ✅ **Full MERN Stack** – MongoDB, Express, React, Node
- ✅ **AI Integration** – OpenAI GPT for chatbot, recommendations, quiz generation
- ✅ **Cloud Storage** – Cloudinary for video/image hosting
- ✅ **Payment Processing** – Stripe Checkout + webhooks
- ✅ **Real-time** – Socket.IO for live features
- ✅ **JWT Auth** – Role-based access control (Student/Instructor/Admin)
- ✅ **PDF Generation** – Certificate generation with PDFKit
- ✅ **Data Visualization** – Recharts analytics dashboard
- ✅ **SaaS Thinking** – Multi-tenant, roles, subscriptions, payments

---

## 📄 License
MIT – Free for personal and commercial use.
