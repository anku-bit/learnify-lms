import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactPlayer from 'react-player';
import { courseAPI, progressAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function CourseLearn() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [currentSection, setCurrentSection] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [noteContent, setNoteContent] = useState('');
  const playerRef = useRef(null);
  const watchTimeRef = useRef(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [{ data: courseData }, { data: progressData }] = await Promise.all([
          courseAPI.getOne(courseId),
          progressAPI.getCourse(courseId)
        ]);
        setCourse(courseData.course);
        setProgress(progressData.progress);
        // Set current lesson
        const firstSection = courseData.course.sections?.[0];
        const firstLesson = firstSection?.lessons?.[0];
        if (progressData.progress?.currentLesson) {
          // Find the saved lesson
          for (const section of courseData.course.sections) {
            const lesson = section.lessons.find(l => l._id === progressData.progress.currentLesson?.toString());
            if (lesson) { setCurrentLesson(lesson); setCurrentSection(section); break; }
          }
        } else if (firstLesson) {
          setCurrentLesson(firstLesson);
          setCurrentSection(firstSection);
        }
      } catch {}
      setLoading(false);
    };
    load();
  }, [courseId]);

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const startWatchTracking = () => {
    intervalRef.current = setInterval(() => { watchTimeRef.current += 5; }, 5000);
  };

  const stopWatchTracking = async () => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    if (watchTimeRef.current > 0 && currentLesson) {
      await progressAPI.update({ courseId, lessonId: currentLesson._id, watchTime: watchTimeRef.current });
      watchTimeRef.current = 0;
    }
  };

  const handleLessonComplete = async () => {
    if (!currentLesson) return;
    try {
      const { data } = await progressAPI.update({ courseId, lessonId: currentLesson._id, completed: true });
      setProgress(data.progress);
      toast.success('Lesson completed! ✅');
    } catch {}
  };

  const selectLesson = async (lesson, section) => {
    await stopWatchTracking();
    setCurrentLesson(lesson);
    setCurrentSection(section);
    setPlaying(false);
    await progressAPI.update({ courseId, lessonId: lesson._id });
  };

  const isLessonCompleted = (lessonId) => progress?.completedLessons?.includes(lessonId?.toString());

  const saveNote = async () => {
    if (!noteContent.trim()) return;
    const timestamp = playerRef.current?.getCurrentTime() || 0;
    await progressAPI.addNote({ courseId, lessonId: currentLesson._id, timestamp, content: noteContent });
    setNoteContent('');
    toast.success('Note saved!');
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!course) return <div className="page-loader"><p>Course not found</p></div>;

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 70px)', overflow: 'hidden' }}>
      {/* Sidebar */}
      <div style={{ width: sidebarOpen ? 320 : 0, overflow: 'hidden', transition: 'width 0.3s ease', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
          <h3 style={{ fontSize: 15, marginBottom: 8 }}>{course.title}</h3>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress?.progressPercentage || 0}%` }} />
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6 }}>
            {progress?.progressPercentage || 0}% complete ({progress?.completedLessons?.length || 0}/{course.totalLessons})
          </p>
        </div>
        <div style={{ overflow: 'auto', flex: 1 }}>
          {course.sections?.map((section, si) => (
            <div key={si}>
              <div style={{ padding: '14px 16px 8px', background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0 }}>
                <p style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>
                  {si + 1}. {section.title}
                </p>
              </div>
              {section.lessons?.map((lesson, li) => (
                <button key={li} onClick={() => selectLesson(lesson, section)}
                  style={{ width: '100%', padding: '12px 16px', background: currentLesson?._id === lesson._id ? 'rgba(99,102,241,0.15)' : 'none', border: 'none', cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'center', borderLeft: `3px solid ${currentLesson?._id === lesson._id ? 'var(--accent-primary)' : 'transparent'}` }}>
                  <span style={{ fontSize: 18, flexShrink: 0 }}>
                    {isLessonCompleted(lesson._id) ? '✅' : currentLesson?._id === lesson._id ? '▶️' : '⭕'}
                  </span>
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ fontSize: 13, color: currentLesson?._id === lesson._id ? 'var(--text-primary)' : 'var(--text-secondary)', lineHeight: 1.4 }}>
                      {lesson.title}
                    </p>
                    {lesson.duration > 0 && (
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{Math.floor(lesson.duration / 60)}m</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* Top bar */}
        <div style={{ padding: '12px 20px', background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? '◀' : '▶'} Curriculum
          </button>
          <span style={{ flex: 1, fontWeight: 600 }}>{currentLesson?.title}</span>
          <Link to={`/courses/${courseId}`} className="btn btn-secondary btn-sm">Course Page</Link>
        </div>

        {/* Video */}
        <div style={{ flex: 1, padding: 24 }}>
          {currentLesson?.videoUrl ? (
            <div style={{ maxWidth: 900, margin: '0 auto' }}>
              <div className="video-container">
                <ReactPlayer
                  ref={playerRef}
                  url={currentLesson.videoUrl}
                  width="100%"
                  height="100%"
                  controls
                  playing={playing}
                  onPlay={() => { setPlaying(true); startWatchTracking(); }}
                  onPause={stopWatchTracking}
                  onEnded={handleLessonComplete}
                />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
                <button onClick={handleLessonComplete} className="btn btn-secondary btn-sm">
                  {isLessonCompleted(currentLesson._id) ? '✅ Completed' : '⭕ Mark Complete'}
                </button>
                <Link to={`/ai-tutor?context=${encodeURIComponent(course.title + ' - ' + currentLesson.title)}`} className="btn btn-secondary btn-sm">
                  🤖 Ask AI Tutor
                </Link>
              </div>

              {/* Notes */}
              <div className="card" style={{ padding: 20, marginTop: 24 }}>
                <h4 style={{ marginBottom: 12 }}>📝 Add Note</h4>
                <textarea
                  rows={3}
                  placeholder="Write your notes here..."
                  value={noteContent}
                  onChange={e => setNoteContent(e.target.value)}
                  style={{ marginBottom: 8, resize: 'vertical' }}
                />
                <button onClick={saveNote} className="btn btn-secondary btn-sm">Save Note</button>
              </div>

              {/* Resources */}
              {currentLesson?.resources?.length > 0 && (
                <div className="card" style={{ padding: 20, marginTop: 16 }}>
                  <h4 style={{ marginBottom: 12 }}>📎 Resources</h4>
                  {currentLesson.resources.map((r, i) => (
                    <a key={i} href={r.url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ marginRight: 8 }}>
                      {r.title}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-center" style={{ height: 400, flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 64 }}>📖</div>
              <h3>Select a lesson to start learning</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Choose a lesson from the curriculum sidebar</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
