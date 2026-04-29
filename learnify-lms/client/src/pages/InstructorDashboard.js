import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analyticsAPI, courseAPI } from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await analyticsAPI.getInstructor();
        setStats(data.stats || {});
        setCourses(data.courses || []);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const handleDelete = async (courseId, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(courseId);
    try {
      await courseAPI.delete(courseId);
      setCourses(prev => prev.filter(c => c._id !== courseId));
      toast.success('Course deleted');
    } catch { toast.error('Delete failed'); }
    setDeleting(null);
  };

  const handleTogglePublish = async (course) => {
    try {
      const formData = new FormData();
      formData.append('isPublished', String(!course.isPublished));
      await courseAPI.update(course._id, formData);
      setCourses(prev => prev.map(c => c._id === course._id ? { ...c, isPublished: !c.isPublished } : c));
      toast.success(`Course ${!course.isPublished ? 'published' : 'unpublished'}`);
    } catch { toast.error('Update failed'); }
  };

  const chartData = courses.map(c => ({
    name: c.title.slice(0, 20) + (c.title.length > 20 ? '...' : ''),
    students: c.totalEnrolled,
    rating: parseFloat(c.rating?.toFixed(1)) || 0
  }));

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div style={{ minHeight: 'calc(100vh - 70px)', padding: '40px 24px' }}>
      <div className="container" style={{ maxWidth: 1100 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, marginBottom: 4 }}>Instructor Dashboard</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Manage your courses and track performance</p>
          </div>
          <Link to="/instructor/create-course" className="btn btn-primary">+ Create Course</Link>
        </div>

        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: 32 }}>
          {[
            { icon: '📚', value: stats.totalCourses || 0, label: 'Total Courses', color: 'var(--accent-primary)' },
            { icon: '👥', value: stats.totalEnrolled || 0, label: 'Total Students', color: 'var(--accent-green)' },
            { icon: '⭐', value: stats.avgRating || '0.0', label: 'Avg Rating', color: 'var(--accent-gold)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Chart */}
        {courses.length > 0 && (
          <div className="card" style={{ padding: 24, marginBottom: 32 }}>
            <h3 style={{ marginBottom: 20 }}>Student Enrollment by Course</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-light)', borderRadius: 8 }} />
                <Bar dataKey="students" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Courses Table */}
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 20 }}>
            My Courses ({courses.length})
          </h2>
          {courses.length === 0 ? (
            <div className="card" style={{ padding: 60, textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📝</div>
              <h3 style={{ marginBottom: 12 }}>No courses yet</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Create your first course and start teaching!</p>
              <Link to="/instructor/create-course" className="btn btn-primary">Create First Course</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {courses.map(course => (
                <div key={course._id} className="card" style={{ padding: 20, display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div style={{ width: 80, height: 54, borderRadius: 8, background: 'var(--bg-elevated)', overflow: 'hidden', flexShrink: 0 }}>
                    {course.thumbnail
                      ? <img src={course.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div className="flex-center" style={{ height: '100%', fontSize: 24 }}>📚</div>
                    }
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <h4 style={{ fontSize: 15 }}>{course.title}</h4>
                      <span className={`badge ${course.isPublished ? 'badge-green' : 'badge-gold'}`}>
                        {course.isPublished ? '✅ Published' : '⏸ Draft'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 20, color: 'var(--text-muted)', fontSize: 13 }}>
                      <span>👥 {course.totalEnrolled} students</span>
                      <span>⭐ {course.rating?.toFixed(1) || '0.0'}</span>
                      <span>📹 {course.totalLessons} lessons</span>
                      <span className="badge badge-primary" style={{ fontSize: 11 }}>{course.category}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <Link to={`/courses/${course._id}`} className="btn btn-secondary btn-sm">👁 View</Link>
                    <Link to={`/instructor/edit-course/${course._id}`} className="btn btn-secondary btn-sm">✏️ Edit</Link>
                    <button onClick={() => handleTogglePublish(course)} className="btn btn-secondary btn-sm">
                      {course.isPublished ? '⏸' : '▶️'}
                    </button>
                    <button onClick={() => handleDelete(course._id, course.title)} disabled={deleting === course._id} className="btn btn-secondary btn-sm" style={{ color: 'var(--accent-red)' }}>
                      {deleting === course._id ? '⏳' : '🗑'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
