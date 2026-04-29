import React from 'react';
import { Link } from 'react-router-dom';

const Stars = ({ rating }) => {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(s => (
        <span key={s} style={{ color: s <= Math.round(rating) ? 'var(--accent-gold)' : 'var(--text-muted)' }}>★</span>
      ))}
      <span style={{ color: 'var(--text-secondary)', marginLeft: 4 }}>({rating?.toFixed(1) || '0.0'})</span>
    </div>
  );
};

export default function CourseCard({ course }) {
  const formatDuration = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <Link to={`/courses/${course._id}`} className="course-card" style={{ display: 'block' }}>
      <div className="course-card-thumb">
        {course.thumbnail
          ? <img src={course.thumbnail} alt={course.title} loading="lazy" />
          : <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, background: 'linear-gradient(135deg, var(--bg-elevated), var(--bg-card))' }}>📚</div>
        }
        <div style={{ position: 'absolute', top: 12, left: 12 }}>
          <span className={`badge ${course.isFree ? 'badge-green' : 'badge-primary'}`}>
            {course.isFree ? 'FREE' : course.level}
          </span>
        </div>
      </div>
      <div className="course-card-body">
        <div className="course-card-meta">
          <span className="badge badge-primary" style={{ fontSize: 11 }}>{course.category}</span>
          <Stars rating={course.rating} />
        </div>
        <h3>{course.title}</h3>
        <div className="course-card-instructor">
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
            {course.instructor?.name?.[0]?.toUpperCase()}
          </div>
          {course.instructor?.name}
        </div>
        <div style={{ display: 'flex', gap: 16, color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>
          <span>📹 {course.totalLessons} lessons</span>
          {course.totalDuration > 0 && <span>⏱ {formatDuration(course.totalDuration)}</span>}
          <span>👥 {course.totalEnrolled?.toLocaleString()}</span>
        </div>
        <div className="course-card-footer">
          <span className={`course-price ${course.isFree ? 'free' : ''}`}>
            {course.isFree ? 'Free' : `$${course.price}`}
          </span>
          <span className="btn btn-primary btn-sm">View Course</span>
        </div>
      </div>
    </Link>
  );
}
