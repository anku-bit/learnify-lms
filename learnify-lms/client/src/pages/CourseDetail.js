import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { courseAPI, paymentAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedSections, setExpandedSections] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await courseAPI.getOne(id);
        setCourse(data.course);
        setIsEnrolled(data.isEnrolled);
        if (data.course.sections.length > 0) {
          setExpandedSections({ 0: true });
        }
      } catch { toast.error('Course not found'); navigate('/courses'); }
      setLoading(false);
    };
    load();
  }, [id, navigate]);

  const handleEnroll = async () => {
    if (!user) return navigate('/login');
    if (course.price > 0 && !course.isFree) {
      try {
        setEnrolling(true);
        const { data } = await paymentAPI.createCheckout(course._id);
        window.location.href = data.url;
      } catch { toast.error('Payment setup failed'); }
      setEnrolling(false);
      return;
    }
    setEnrolling(true);
    try {
      await courseAPI.enroll(course._id);
      setIsEnrolled(true);
      toast.success('Enrolled successfully! 🎉');
    } catch (err) { toast.error(err.response?.data?.message || 'Enrollment failed'); }
    setEnrolling(false);
  };

  const formatDuration = (s) => { const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); return h > 0 ? `${h}h ${m}m` : `${m}m`; };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!course) return null;

  return (
    <div>
      {/* Header */}
      <div style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', padding: '48px 0' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 48, alignItems: 'start' }}>
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              <span className="badge badge-primary">{course.category}</span>
              <span className="badge badge-gold">{course.level}</span>
              {course.isFree && <span className="badge badge-green">FREE</span>}
            </div>
            <h1 style={{ fontSize: 'clamp(24px,3vw,40px)', marginBottom: 16 }}>{course.title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 24 }}>{course.shortDescription || course.description?.slice(0, 200)}</p>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: 14 }}>
              <span>⭐ {course.rating?.toFixed(1)} ({course.totalReviews} reviews)</span>
              <span>👥 {course.totalEnrolled?.toLocaleString()} students</span>
              <span>📹 {course.totalLessons} lessons</span>
              {course.totalDuration > 0 && <span>⏱ {formatDuration(course.totalDuration)}</span>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                {course.instructor?.name?.[0]}
              </div>
              <div>
                <p style={{ fontWeight: 600 }}>{course.instructor?.name}</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Instructor</p>
              </div>
            </div>
          </div>

          {/* Enroll Card */}
          <div className="card" style={{ padding: 24, position: 'sticky', top: 90 }}>
            {course.thumbnail && (
              <div style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 20, paddingTop: '56.25%', position: 'relative', background: 'var(--bg-elevated)' }}>
                <img src={course.thumbnail} alt={course.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
            <div style={{ fontSize: 36, fontFamily: 'var(--font-display)', fontWeight: 800, marginBottom: 4, color: course.isFree ? 'var(--accent-green)' : 'var(--accent-primary)' }}>
              {course.isFree ? 'Free' : `$${course.price}`}
              {course.originalPrice && course.originalPrice > course.price && (
                <span style={{ fontSize: 18, color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: 12 }}>${course.originalPrice}</span>
              )}
            </div>
            {isEnrolled ? (
              <Link to={`/learn/${course._id}`} className="btn btn-primary btn-full btn-lg" style={{ marginTop: 12 }}>Continue Learning →</Link>
            ) : (
              <button onClick={handleEnroll} disabled={enrolling} className="btn btn-primary btn-full btn-lg" style={{ marginTop: 12 }}>
                {enrolling ? 'Processing...' : course.isFree ? 'Enroll Free' : `Buy for $${course.price}`}
              </button>
            )}
            <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {['📹 HD Video Streaming', '♾️ Lifetime Access', '📱 Mobile Access', '🏆 Certificate of Completion', '💬 AI Doubt Solver'].map(f => (
                <div key={f} style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{f}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>
        <div className="tabs">
          {['overview', 'curriculum', 'reviews'].map(t => (
            <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div style={{ maxWidth: 800 }}>
            {course.objectives?.length > 0 && (
              <div className="card" style={{ padding: 28, marginBottom: 24 }}>
                <h3 style={{ marginBottom: 16 }}>What you'll learn</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {course.objectives.map((obj, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, fontSize: 14 }}>
                      <span style={{ color: 'var(--accent-green)', flexShrink: 0 }}>✓</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{obj}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <h3 style={{ marginBottom: 12 }}>About this course</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{course.description}</p>
            {course.requirements?.length > 0 && (
              <div style={{ marginTop: 32 }}>
                <h3 style={{ marginBottom: 12 }}>Requirements</h3>
                <ul style={{ paddingLeft: 20 }}>
                  {course.requirements.map((r, i) => <li key={i} style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>{r}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'curriculum' && (
          <div style={{ maxWidth: 800 }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
              {course.totalLessons} lessons · {course.sections?.length} sections
            </p>
            {course.sections?.map((section, si) => (
              <div key={si} className="card" style={{ marginBottom: 12, overflow: 'hidden' }}>
                <button onClick={() => setExpandedSections(p => ({ ...p, [si]: !p[si] }))}
                  style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-primary)' }}>
                  <span style={{ fontWeight: 600 }}>{section.title}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                    {section.lessons?.length} lessons {expandedSections[si] ? '▲' : '▼'}
                  </span>
                </button>
                {expandedSections[si] && section.lessons?.map((lesson, li) => (
                  <div key={li} style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <span>{isEnrolled || lesson.isFree ? '▶️' : '🔒'}</span>
                      <span style={{ fontSize: 14 }}>{lesson.title}</span>
                      {lesson.isFree && <span className="badge badge-green" style={{ fontSize: 11 }}>FREE</span>}
                    </div>
                    {lesson.duration > 0 && <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{Math.floor(lesson.duration / 60)}m</span>}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div style={{ maxWidth: 700 }}>
            {course.reviews?.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>No reviews yet. Be the first!</p>
            ) : (
              course.reviews?.map((review, i) => (
                <div key={i} className="card" style={{ padding: 20, marginBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
                      {review.user?.name?.[0]}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600 }}>{review.user?.name}</p>
                      <div style={{ display: 'flex', gap: 2 }}>
                        {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= review.rating ? 'var(--accent-gold)' : 'var(--text-muted)' }}>★</span>)}
                      </div>
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{review.comment}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
