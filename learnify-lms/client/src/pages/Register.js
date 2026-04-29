import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const data = await register(form.name, form.email, form.password, form.role);
      toast.success('Account created! Welcome to Learnify 🎉');
      navigate(data.user.role === 'instructor' ? '/instructor' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="auth-logo">
          <Link to="/" style={{ fontSize: 28, fontFamily: 'var(--font-display)', fontWeight: 800, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>⚡ Learnify</Link>
          <p style={{ marginTop: 8, color: 'var(--text-secondary)', fontSize: 14 }}>Create your free account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" placeholder="John Doe" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" placeholder="Min. 6 characters" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">I want to</label>
            <div style={{ display: 'flex', gap: 12 }}>
              {[{ value: 'student', label: '🎓 Learn', desc: 'Take courses' }, { value: 'instructor', label: '🧑‍🏫 Teach', desc: 'Create courses' }].map(r => (
                <label key={r.value} style={{ flex: 1, padding: 16, border: `2px solid ${form.role === r.value ? 'var(--accent-primary)' : 'var(--border-light)'}`, borderRadius: 'var(--radius)', cursor: 'pointer', background: form.role === r.value ? 'rgba(99,102,241,0.1)' : 'transparent', textAlign: 'center', transition: 'all 0.2s' }}>
                  <input type="radio" value={r.value} checked={form.role === r.value} onChange={() => setForm({...form, role: r.value})} style={{ display: 'none' }} />
                  <div style={{ fontWeight: 700 }}>{r.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.desc}</div>
                </label>
              ))}
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--text-secondary)', fontSize: 14 }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
