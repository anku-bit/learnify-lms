import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { courseAPI } from '../utils/api';
import CourseCard from '../components/course/CourseCard';

const CATEGORIES = ['All', 'Web Development', 'Data Science', 'Mobile Dev', 'AI/ML', 'DevOps', 'Design', 'Cybersecurity', 'Blockchain'];
const LEVELS = ['All', 'beginner', 'intermediate', 'advanced'];
const SORTS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_low', label: 'Price: Low' },
  { value: 'price_high', label: 'Price: High' },
];

export default function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [level, setLevel] = useState('All');
  const [sort, setSort] = useState('popular');
  const [page, setPage] = useState(1);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, sort };
      if (category !== 'All') params.category = category;
      if (level !== 'All') params.level = level;
      if (search) params.search = search;
      const { data } = await courseAPI.getAll(params);
      setCourses(data.courses || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch {}
    setLoading(false);
  }, [page, sort, category, level, search]);

  useEffect(() => { loadCourses(); }, [loadCourses]);
  useEffect(() => { setPage(1); }, [category, level, sort, search]);

  return (
    <div style={{ minHeight: 'calc(100vh - 70px)' }}>
      {/* Header */}
      <div style={{ background: 'var(--bg-secondary)', padding: '48px 0', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, marginBottom: 16 }}>Browse Courses</h1>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="🔍 Search courses..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ maxWidth: 360 }}
            />
            <select value={sort} onChange={e => setSort(e.target.value)} style={{ width: 180 }}>
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <select value={level} onChange={e => setLevel(e.target.value)} style={{ width: 160 }}>
              {LEVELS.map(l => <option key={l} value={l}>{l === 'All' ? 'All Levels' : l}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} className={`badge ${category === cat ? 'badge-primary' : ''}`}
              style={{ cursor: 'pointer', border: '1px solid var(--border-light)', padding: '8px 16px', fontSize: 13, background: category === cat ? undefined : 'transparent', color: category === cat ? undefined : 'var(--text-secondary)' }}>
              {cat}
            </button>
          ))}
        </div>

        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          {loading ? 'Loading...' : `${total} courses found`}
        </p>

        {loading ? (
          <div className="flex-center" style={{ height: 300 }}><div className="spinner" /></div>
        ) : courses.length === 0 ? (
          <div className="flex-center" style={{ height: 200, flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 48 }}>📭</div>
            <p style={{ color: 'var(--text-secondary)' }}>No courses found. Try different filters.</p>
          </div>
        ) : (
          <>
            <div className="courses-grid">
              {courses.map(course => <CourseCard key={course._id} course={course} />)}
            </div>
            {/* Pagination */}
            {pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
                {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)} className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-secondary'}`}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
