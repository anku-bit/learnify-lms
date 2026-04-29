import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { progressAPI, aiAPI, certAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

const SidebarLink = ({ to, icon, label, active }) => (
  <Link to={to} className={`sidebar-link ${active ? 'active' : ''}`}>
    <span>{icon}</span> {label}
  </Link>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [progresses, setProgresses] = useState([]);
  const [stats, setStats] = useState({});
  const [insights, setInsights] = useState([]);
  const [aiStats, setAiStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [{ data: prog }, { data: ai }] = await Promise.all([
          progressAPI.getDashboard(),
          aiAPI.getLearningInsights()
        ]);
        setProgresses(prog.progresses || []);
        setStats(prog.stats || {});
        setInsights(ai.insights || []);
        setAiStats(ai.stats || null);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const categoryData = aiStats?.categoryBreakdown
    ? Object.entries(aiStats.categoryBreakdown).map(([name, value]) => ({ name, value }))
    : [];

  const weeklyData = [
    { day: 'Mon', minutes: 45 }, { day: 'Tue', minutes: 90 }, { day: 'Wed', minutes: 30 },
    { day: 'Thu', minutes: 120 }, { day: 'Fri', minutes: 60 }, { day: 'Sat', minutes: 150 }, { day: 'Sun', minutes: 75 }
  ];

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ padding: '0 8px 24px', borderBottom: '1px solid var(--border)', marginBottom: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <p style={{ fontWeight: 700 }}>{user?.name}</p>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{user?.email}</p>
          <span className="badge badge-primary" style={{ marginTop: 8 }}>{user?.role}</span>
        </div>
        <nav className="sidebar-nav">
          <SidebarLink to="/dashboard" icon="📊" label="Dashboard" active />
          <SidebarLink to="/courses" icon="📚" label="Browse Courses" />
          <SidebarLink to="/ai-tutor" icon="🤖" label="AI Tutor" />
          <SidebarLink to="/certificates" icon="🏆" label="Certificates" />
          <SidebarLink to="/profile" icon="👤" label="Profile" />
          {user?.role === 'instructor' && <SidebarLink to="/instructor" icon="🧑‍🏫" label="Instructor" />}
        </nav>
      </aside>

      {/* Content */}
      <main className="dashboard-content">
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 4 }}>
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Here's your learning progress</p>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          {[
            { icon: '📚', value: stats.totalEnrolled || 0, label: 'Enrolled Courses', color: 'var(--accent-primary)' },
            { icon: '✅', value: stats.completed || 0, label: 'Completed', color: 'var(--accent-green)' },
            { icon: '⏳', value: stats.inProgress || 0, label: 'In Progress', color: 'var(--accent-gold)' },
            { icon: '⏱', value: `${Math.round((stats.totalWatchTime || 0) / 60)}h`, label: 'Hours Learned', color: 'var(--accent-secondary)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ marginBottom: 20 }}>Weekly Activity</h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorMin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-light)', borderRadius: 8 }} labelStyle={{ color: 'var(--text-primary)' }} />
                <Area type="monotone" dataKey="minutes" stroke="#6366f1" strokeWidth={2} fill="url(#colorMin)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ marginBottom: 20 }}>Categories</h3>
            {categoryData.length > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <PieChart width={140} height={140}>
                  <Pie data={categoryData} cx={65} cy={65} innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
                    {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                </PieChart>
                <div style={{ flex: 1 }}>
                  {categoryData.slice(0, 4).map((c, i) => (
                    <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{c.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-center" style={{ height: 140, flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 32 }}>📊</span>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Enroll in courses to see data</p>
              </div>
            )}
          </div>
        </div>

        {/* AI Insights */}
        {insights.length > 0 && (
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 16 }}>🤖 AI Learning Insights</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 16 }}>
              {insights.map((ins, i) => (
                <div key={i} className="card" style={{ padding: 20, borderLeft: '3px solid var(--accent-primary)' }}>
                  <div style={{ fontSize: 28, marginBottom: 10 }}>{ins.icon}</div>
                  <h4 style={{ marginBottom: 6 }}>{ins.title}</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{ins.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Courses */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>My Courses</h2>
            <Link to="/courses" className="btn btn-secondary btn-sm">+ Enroll More</Link>
          </div>
          {progresses.length === 0 ? (
            <div className="card" style={{ padding: 48, textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📚</div>
              <h3 style={{ marginBottom: 8 }}>No courses yet</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Start your learning journey today!</p>
              <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {progresses.map(p => (
                <div key={p._id} className="card" style={{ padding: 20, display: 'flex', gap: 20, alignItems: 'center' }}>
                  <div style={{ width: 80, height: 54, borderRadius: 8, background: 'var(--bg-elevated)', overflow: 'hidden', flexShrink: 0 }}>
                    {p.course?.thumbnail
                      ? <img src={p.course.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div className="flex-center" style={{ height: '100%', fontSize: 24 }}>📚</div>
                    }
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <h4 style={{ fontSize: 15 }}>{p.course?.title}</h4>
                      <span className={`badge ${p.isCompleted ? 'badge-green' : 'badge-primary'}`}>
                        {p.isCompleted ? '✅ Completed' : `${p.progressPercentage}%`}
                      </span>
                    </div>
                    <div className="progress-bar" style={{ marginBottom: 6 }}>
                      <div className="progress-fill" style={{ width: `${p.progressPercentage}%` }} />
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                      Last watched: {p.lastWatched ? new Date(p.lastWatched).toLocaleDateString() : 'Not started'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {p.isCompleted ? (
                      <Link to={`/certificates`} className="btn btn-secondary btn-sm">🏆 Get Cert</Link>
                    ) : (
                      <Link to={`/learn/${p.course?._id}`} className="btn btn-primary btn-sm">Continue →</Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
