import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { courseAPI, aiAPI, quizAPI } from '../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Web Development', 'Data Science', 'Mobile Dev', 'AI/ML', 'DevOps', 'Design', 'Cybersecurity', 'Blockchain', 'Other'];
const LEVELS = ['beginner', 'intermediate', 'advanced'];

export default function CreateCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const [form, setForm] = useState({
    title: '', description: '', shortDescription: '', category: 'Web Development',
    level: 'beginner', price: 0, isFree: false, requirements: [''], objectives: [''],
    tags: '', language: 'English', isPublished: false
  });

  const [sections, setSections] = useState([{
    title: 'Introduction', order: 1, lessons: [{ title: 'Welcome', description: '', isFree: true, videoUrl: '', duration: 0, order: 1 }]
  }]);

  useEffect(() => {
    if (isEdit) {
      const load = async () => {
        try {
          const { data } = await courseAPI.getOne(id);
          const c = data.course;
          setForm({
            title: c.title, description: c.description, shortDescription: c.shortDescription || '',
            category: c.category, level: c.level, price: c.price, isFree: c.isFree,
            requirements: c.requirements?.length ? c.requirements : [''],
            objectives: c.objectives?.length ? c.objectives : [''],
            tags: c.tags?.join(', ') || '', language: c.language || 'English', isPublished: c.isPublished
          });
          if (c.sections?.length) setSections(c.sections);
          if (c.thumbnail) setThumbnailPreview(c.thumbnail);
        } catch { toast.error('Course not found'); navigate('/instructor'); }
      };
      load();
    }
  }, [id, isEdit, navigate]);

  const handleThumbnail = (e) => {
    const file = e.target.files[0];
    if (file) { setThumbnail(file); setThumbnailPreview(URL.createObjectURL(file)); }
  };

  const uploadVideo = async (file, sIdx, lIdx) => {
    const fd = new FormData();
    fd.append('video', file);
    try {
      const { data } = await courseAPI.uploadVideo(fd, (e) => setUploadProgress(Math.round((e.loaded * 100) / e.total)));
      setSections(prev => {
        const s = [...prev];
        s[sIdx].lessons[lIdx].videoUrl = data.videoUrl;
        s[sIdx].lessons[lIdx].duration = data.duration || 0;
        return s;
      });
      setUploadProgress(0);
      toast.success('Video uploaded!');
    } catch { toast.error('Video upload failed'); setUploadProgress(0); }
  };

  const addSection = () => setSections(prev => [...prev, { title: `Section ${prev.length + 1}`, order: prev.length + 1, lessons: [] }]);

  const addLesson = (sIdx) => setSections(prev => {
    const s = [...prev];
    s[sIdx].lessons.push({ title: 'New Lesson', description: '', isFree: false, videoUrl: '', duration: 0, order: s[sIdx].lessons.length + 1 });
    return s;
  });

  const updateSection = (sIdx, key, val) => setSections(prev => { const s = [...prev]; s[sIdx][key] = val; return s; });
  const updateLesson = (sIdx, lIdx, key, val) => setSections(prev => { const s = [...prev]; s[sIdx].lessons[lIdx][key] = val; return s; });
  const removeLesson = (sIdx, lIdx) => setSections(prev => { const s = [...prev]; s[sIdx].lessons.splice(lIdx, 1); return s; });
  const removeSection = (sIdx) => setSections(prev => prev.filter((_, i) => i !== sIdx));

  const updateList = (key, idx, val) => setForm(prev => { const arr = [...prev[key]]; arr[idx] = val; return { ...prev, [key]: arr }; });
  const addListItem = (key) => setForm(prev => ({ ...prev, [key]: [...prev[key], ''] }));
  const removeListItem = (key, idx) => setForm(prev => ({ ...prev, [key]: prev[key].filter((_, i) => i !== idx) }));

  const handleSubmit = async (publish = false) => {
    if (!form.title || !form.description) return toast.error('Title and description required');
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries({ ...form, isPublished: publish }).forEach(([k, v]) => {
        if (Array.isArray(v)) fd.append(k, JSON.stringify(v));
        else fd.append(k, String(v));
      });
      fd.append('sections', JSON.stringify(sections));
      if (thumbnail) fd.append('thumbnail', thumbnail);

      if (isEdit) {
        await courseAPI.update(id, fd);
        toast.success('Course updated!');
      } else {
        await courseAPI.create(fd);
        toast.success('Course created!');
      }
      navigate('/instructor');
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    setSaving(false);
  };

  const generateAIQuiz = async (sIdx) => {
    const section = sections[sIdx];
    try {
      const { data } = await aiAPI.generateQuiz({ topic: `${form.title} - ${section.title}`, count: 5 });
      toast.success('AI Quiz generated! Save course first then create quiz.');
    } catch { toast.error('AI quiz generation failed'); }
  };

  const steps = [
    { num: 1, label: 'Basic Info' },
    { num: 2, label: 'Curriculum' },
    { num: 3, label: 'Pricing' },
    { num: 4, label: 'Review' },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 8 }}>
        {isEdit ? '✏️ Edit Course' : '🆕 Create New Course'}
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Build an engaging course for your students</p>

      {/* Step indicator */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 40 }}>
        {steps.map((s, i) => (
          <React.Fragment key={s.num}>
            <button onClick={() => setStep(s.num)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: step === s.num ? 'var(--accent-primary)' : step > s.num ? 'rgba(99,102,241,0.2)' : 'var(--bg-elevated)', border: 'none', cursor: 'pointer', color: step === s.num ? 'white' : step > s.num ? 'var(--accent-primary)' : 'var(--text-secondary)', borderRadius: i === 0 ? '8px 0 0 8px' : i === steps.length - 1 ? '0 8px 8px 0' : 0, fontSize: 14, fontWeight: 600 }}>
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: step === s.num ? 'rgba(255,255,255,0.3)' : step > s.num ? 'var(--accent-green)' : 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
                {step > s.num ? '✓' : s.num}
              </span>
              {s.label}
            </button>
            {i < steps.length - 1 && <div style={{ width: 1, background: 'var(--border)' }} />}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Basic Info */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="form-group">
            <label className="form-label">Course Title *</label>
            <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Complete React Development Course 2024" />
          </div>
          <div className="form-group">
            <label className="form-label">Short Description</label>
            <input value={form.shortDescription} onChange={e => setForm({...form, shortDescription: e.target.value})} placeholder="One-line pitch for your course" />
          </div>
          <div className="form-group">
            <label className="form-label">Full Description *</label>
            <textarea rows={6} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Describe what students will learn..." style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Level</label>
              <select value={form.level} onChange={e => setForm({...form, level: e.target.value})}>
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Course Thumbnail</label>
            <input type="file" accept="image/*" onChange={handleThumbnail} style={{ padding: 12 }} />
            {thumbnailPreview && <img src={thumbnailPreview} alt="Preview" style={{ marginTop: 12, maxWidth: 300, borderRadius: 8 }} />}
          </div>
          <div className="form-group">
            <label className="form-label">What students will learn</label>
            {form.objectives.map((obj, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input value={obj} onChange={e => updateList('objectives', i, e.target.value)} placeholder="Learning objective..." />
                <button onClick={() => removeListItem('objectives', i)} className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }}>✕</button>
              </div>
            ))}
            <button onClick={() => addListItem('objectives')} className="btn btn-secondary btn-sm">+ Add Objective</button>
          </div>
          <div className="form-group">
            <label className="form-label">Requirements</label>
            {form.requirements.map((req, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input value={req} onChange={e => updateList('requirements', i, e.target.value)} placeholder="Prerequisite..." />
                <button onClick={() => removeListItem('requirements', i)} className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }}>✕</button>
              </div>
            ))}
            <button onClick={() => addListItem('requirements')} className="btn btn-secondary btn-sm">+ Add Requirement</button>
          </div>
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="react, javascript, frontend" />
          </div>
          <button onClick={() => setStep(2)} className="btn btn-primary">Next: Build Curriculum →</button>
        </div>
      )}

      {/* Step 2: Curriculum */}
      {step === 2 && (
        <div>
          {sections.map((section, sIdx) => (
            <div key={sIdx} className="card" style={{ padding: 0, marginBottom: 16, overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', background: 'var(--bg-elevated)', display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>Section {sIdx + 1}</span>
                <input value={section.title} onChange={e => updateSection(sIdx, 'title', e.target.value)} style={{ flex: 1, background: 'var(--bg-card)' }} />
                <button onClick={() => generateAIQuiz(sIdx)} className="btn btn-secondary btn-sm">🤖 AI Quiz</button>
                {sections.length > 1 && <button onClick={() => removeSection(sIdx)} className="btn btn-secondary btn-sm" style={{ color: 'var(--accent-red)' }}>✕</button>}
              </div>

              {section.lessons?.map((lesson, lIdx) => (
                <div key={lIdx} style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: 13, flexShrink: 0 }}>Lesson {lIdx + 1}</span>
                    <input value={lesson.title} onChange={e => updateLesson(sIdx, lIdx, 'title', e.target.value)} placeholder="Lesson title" style={{ flex: 1 }} />
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', flexShrink: 0, cursor: 'pointer' }}>
                      <input type="checkbox" checked={lesson.isFree} onChange={e => updateLesson(sIdx, lIdx, 'isFree', e.target.checked)} style={{ width: 'auto' }} />
                      Free Preview
                    </label>
                    <button onClick={() => removeLesson(sIdx, lIdx)} className="btn btn-secondary btn-sm" style={{ color: 'var(--accent-red)', flexShrink: 0 }}>✕</button>
                  </div>

                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                      {lesson.videoUrl ? (
                        <div style={{ padding: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid var(--accent-green)', borderRadius: 8, fontSize: 13, color: 'var(--accent-green)' }}>
                          ✅ Video uploaded
                        </div>
                      ) : (
                        <input type="file" accept="video/*" onChange={e => uploadVideo(e.target.files[0], sIdx, lIdx)} style={{ padding: 10, fontSize: 13 }} />
                      )}
                      {uploadProgress > 0 && (
                        <div className="progress-bar" style={{ marginTop: 8 }}>
                          <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
                        </div>
                      )}
                    </div>
                    <input placeholder="Or paste video URL" value={lesson.videoUrl} onChange={e => updateLesson(sIdx, lIdx, 'videoUrl', e.target.value)} style={{ flex: 1 }} />
                  </div>
                </div>
              ))}

              <div style={{ padding: 16, borderTop: '1px solid var(--border)' }}>
                <button onClick={() => addLesson(sIdx)} className="btn btn-secondary btn-sm">+ Add Lesson</button>
              </div>
            </div>
          ))}

          <button onClick={addSection} className="btn btn-secondary" style={{ marginBottom: 24, width: '100%' }}>+ Add Section</button>

          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => setStep(1)} className="btn btn-secondary">← Back</button>
            <button onClick={() => setStep(3)} className="btn btn-primary">Next: Pricing →</button>
          </div>
        </div>
      )}

      {/* Step 3: Pricing */}
      {step === 3 && (
        <div style={{ maxWidth: 500 }}>
          <div className="card" style={{ padding: 32, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 24 }}>Set Your Price</h3>
            <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
              {[{ val: true, label: '🆓 Free', desc: 'Anyone can enroll' }, { val: false, label: '💰 Paid', desc: 'Set your price' }].map(opt => (
                <label key={String(opt.val)} style={{ flex: 1, padding: 20, border: `2px solid ${form.isFree === opt.val ? 'var(--accent-primary)' : 'var(--border-light)'}`, borderRadius: 'var(--radius)', cursor: 'pointer', background: form.isFree === opt.val ? 'rgba(99,102,241,0.1)' : 'transparent', textAlign: 'center' }}>
                  <input type="radio" checked={form.isFree === opt.val} onChange={() => setForm({...form, isFree: opt.val})} style={{ display: 'none' }} />
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>{opt.label}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{opt.desc}</div>
                </label>
              ))}
            </div>

            {!form.isFree && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Price (USD) *</label>
                  <input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({...form, price: parseFloat(e.target.value) || 0})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Original Price (optional)</label>
                  <input type="number" min="0" step="0.01" value={form.originalPrice || ''} onChange={e => setForm({...form, originalPrice: parseFloat(e.target.value) || 0})} placeholder="Strike-through price" />
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => setStep(2)} className="btn btn-secondary">← Back</button>
            <button onClick={() => setStep(4)} className="btn btn-primary">Next: Review →</button>
          </div>
        </div>
      )}

      {/* Step 4: Review */}
      {step === 4 && (
        <div>
          <div className="card" style={{ padding: 32, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 20 }}>Course Summary</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { label: 'Title', val: form.title },
                { label: 'Category', val: form.category },
                { label: 'Level', val: form.level },
                { label: 'Price', val: form.isFree ? 'Free' : `$${form.price}` },
                { label: 'Sections', val: sections.length },
                { label: 'Total Lessons', val: sections.reduce((a, s) => a + s.lessons.length, 0) },
              ].map(item => (
                <div key={item.label} style={{ padding: 16, background: 'var(--bg-elevated)', borderRadius: 8 }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 4 }}>{item.label.toUpperCase()}</p>
                  <p style={{ fontWeight: 600 }}>{item.val}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => setStep(3)} className="btn btn-secondary">← Back</button>
            <button onClick={() => handleSubmit(false)} disabled={saving} className="btn btn-secondary">
              {saving ? 'Saving...' : '💾 Save as Draft'}
            </button>
            <button onClick={() => handleSubmit(true)} disabled={saving} className="btn btn-primary">
              {saving ? 'Publishing...' : '🚀 Publish Course'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
