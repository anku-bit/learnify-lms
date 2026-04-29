import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseAPI, aiAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import CourseCard from '../components/course/CourseCard';

const CATEGORIES = ['Web Development', 'Data Science', 'Mobile Dev', 'AI/ML', 'DevOps', 'Design', 'Cybersecurity', 'Blockchain'];

export default function Home() {
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [recMsg, setRecMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await courseAPI.getAll({ limit: 8, sort: 'popular' });
        setFeaturedCourses(data.courses || []);

        if (user) {
          const { data: rec } = await aiAPI.getRecommendations();
          setRecommendations(rec.courses || []);
          setRecMsg(rec.explanation);
        }
      } catch {}
      setLoading(false);
    };
    load();
  }, [user]);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-badge fade-in">
            <span className="badge badge-primary">🤖 AI-Powered Learning</span>
          </div>
          <h1 className="fade-in fade-in-1">
            Learn Smarter with<br /><span>AI-Driven Education</span>
          </h1>
          <p className="fade-in fade-in-2">
            Get personalized recommendations, an AI doubt solver, smart analytics, and certificates. Your learning journey, supercharged.
          </p>
          <div className="hero-actions fade-in fade-in-3">
            <Link to="/courses" className="btn btn-primary btn-lg">Browse Courses</Link>
            {!user && <Link to="/register" className="btn btn-secondary btn-lg">Start Free Today</Link>}
            {user && <Link to="/ai-tutor" className="btn btn-secondary btn-lg">🤖 Ask AI Tutor</Link>}
          </div>
          <div className="hero-stats fade-in">
            <div className="hero-stat"><strong>50K+</strong><span>Students</span></div>
            <div className="hero-stat"><strong>500+</strong><span>Courses</span></div>
            <div className="hero-stat"><strong>200+</strong><span>Instructors</span></div>
            <div className="hero-stat"><strong>4.8★</strong><span>Avg Rating</span></div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section style={{ padding: '60px 0', background: 'var(--bg-secondary)' }}>
        <div className="container">
          <h2 className="section-title text-center">Browse Categories</h2>
          <p className="section-subtitle text-center">Find courses in your area of interest</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            {CATEGORIES.map((cat, i) => (
              <Link key={cat} to={`/courses?category=${cat}`} className="card" style={{ padding: '16px 24px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 24 }}>
                  {['🌐', '📊', '📱', '🤖', '⚙️', '🎨', '🔒', '₿'][i]}
                </span>
                <span style={{ fontWeight: 600 }}>{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* AI Recommendations */}
      {user && recommendations.length > 0 && (
        <section style={{ padding: '60px 0' }}>
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <span style={{ fontSize: 24 }}>🤖</span>
              <h2 className="section-title" style={{ marginBottom: 0 }}>AI Picks for You</h2>
            </div>
            {recMsg && <p className="section-subtitle">{recMsg}</p>}
            <div className="courses-grid">
              {recommendations.slice(0, 4).map(course => <CourseCard key={course._id} course={course} />)}
            </div>
          </div>
        </section>
      )}

      {/* Featured Courses */}
      <section style={{ padding: '60px 0', background: user ? undefined : undefined }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
            <div>
              <h2 className="section-title">Popular Courses</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Most enrolled courses on the platform</p>
            </div>
            <Link to="/courses" className="btn btn-secondary">View All →</Link>
          </div>
          {loading ? (
            <div className="flex-center" style={{ height: 200 }}><div className="spinner" /></div>
          ) : (
            <div className="courses-grid">
              {featuredCourses.map(course => <CourseCard key={course._id} course={course} />)}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '80px 0', background: 'var(--bg-secondary)' }}>
        <div className="container">
          <h2 className="section-title text-center">Why Learnify?</h2>
          <p className="section-subtitle text-center">Built for the next generation of learners</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 24 }}>
            {[
              { icon: '🤖', title: 'AI Doubt Solver', desc: 'Ask any question and get instant, accurate answers from our AI tutor.' },
              { icon: '🎯', title: 'Personalized Paths', desc: 'AI analyzes your behavior to recommend the perfect next course.' },
              { icon: '📊', title: 'Smart Analytics', desc: 'Track your learning patterns and get AI-powered insights.' },
              { icon: '🏆', title: 'Certificates', desc: 'Earn verified PDF certificates upon completing courses.' },
              { icon: '📹', title: 'HD Video Streaming', desc: 'Watch lessons in crystal-clear quality, pause and resume anytime.' },
              { icon: '📝', title: 'AI Quiz Generator', desc: 'Practice with AI-generated quizzes tailored to your level.' },
            ].map(f => (
              <div key={f.title} className="card" style={{ padding: 28 }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
                <h3 style={{ marginBottom: 8, fontSize: 18 }}>{f.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section style={{ padding: '80px 24px', textAlign: 'center' }}>
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', marginBottom: 16 }}>Ready to Start Learning?</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: 18 }}>Join thousands of students learning on Learnify today.</p>
            <Link to="/register" className="btn btn-primary btn-lg">Create Free Account</Link>
          </div>
        </section>
      )}
    </div>
  );
}
