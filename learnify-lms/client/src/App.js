import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import './styles/global.css';

// Lazy load pages
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const CoursesPage = lazy(() => import('./pages/CoursesPage'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const CourseLearn = lazy(() => import('./pages/CourseLearn'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const InstructorDashboard = lazy(() => import('./pages/InstructorDashboard'));
const CreateCourse = lazy(() => import('./pages/CreateCourse'));
const AIChat = lazy(() => import('./pages/AIChat'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const CertificatesPage = lazy(() => import('./pages/CertificatesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess'));
const VerifyCert = lazy(() => import('./pages/VerifyCert'));
const NotFound = lazy(() => import('./pages/NotFound'));

const Loader = () => (
  <div className="page-loader"><div className="spinner" /></div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (user) return <Navigate to="/dashboard" />;
  return children;
};

const AppRoutes = () => (
  <>
    <Navbar />
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:id" element={<CourseDetail />} />
        <Route path="/verify/:certId" element={<VerifyCert />} />

        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/learn/:courseId" element={<ProtectedRoute><CourseLearn /></ProtectedRoute>} />
        <Route path="/quiz/:quizId" element={<ProtectedRoute><QuizPage /></ProtectedRoute>} />
        <Route path="/certificates" element={<ProtectedRoute><CertificatesPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/ai-tutor" element={<ProtectedRoute><AIChat /></ProtectedRoute>} />
        <Route path="/payment/success" element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />

        <Route path="/instructor" element={<ProtectedRoute roles={['instructor', 'admin']}><InstructorDashboard /></ProtectedRoute>} />
        <Route path="/instructor/create-course" element={<ProtectedRoute roles={['instructor', 'admin']}><CreateCourse /></ProtectedRoute>} />
        <Route path="/instructor/edit-course/:id" element={<ProtectedRoute roles={['instructor', 'admin']}><CreateCourse /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </>
);

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border-light)' },
            success: { iconTheme: { primary: 'var(--accent-green)', secondary: 'white' } },
            error: { iconTheme: { primary: 'var(--accent-red)', secondary: 'white' } }
          }}
        />
      </AuthProvider>
    </Router>
  );
}
