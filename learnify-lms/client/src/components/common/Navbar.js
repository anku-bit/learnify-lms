import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">⚡ Learnify</Link>

        <div className="navbar-links">
          <Link to="/" className={isActive('/')}>Home</Link>
          <Link to="/courses" className={isActive('/courses')}>Courses</Link>
          {user && <Link to="/ai-tutor" className={isActive('/ai-tutor')}>🤖 AI Tutor</Link>}
          {user?.role === 'instructor' && <Link to="/instructor" className={isActive('/instructor')}>Teach</Link>}
        </div>

        <div className="navbar-actions">
          {user ? (
            <>
              <Link to="/dashboard" className="btn btn-secondary btn-sm">Dashboard</Link>
              <div style={{ position: 'relative' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMenuOpen(!menuOpen)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
                    {user.name[0].toUpperCase()}
                  </div>
                  {user.name.split(' ')[0]}
                </button>
                {menuOpen && (
                  <div style={{ position: 'absolute', right: 0, top: '110%', background: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius)', padding: 8, minWidth: 160, zIndex: 200 }}>
                    <Link to="/profile" className="nav-link" style={{ display: 'block', padding: '8px 12px', borderRadius: 8 }} onClick={() => setMenuOpen(false)}>👤 Profile</Link>
                    <Link to="/certificates" className="nav-link" style={{ display: 'block', padding: '8px 12px', borderRadius: 8 }} onClick={() => setMenuOpen(false)}>🏆 Certificates</Link>
                    <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '8px 0' }} />
                    <button className="nav-link" style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', padding: '8px 12px', borderRadius: 8, color: 'var(--accent-red)', cursor: 'pointer' }} onClick={handleLogout}>🚪 Logout</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
