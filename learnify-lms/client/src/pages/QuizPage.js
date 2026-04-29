import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { quizAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function QuizPage() {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await quizAPI.getQuiz(quizId);
        setQuiz(data.quiz);
        if (data.quiz.timeLimit > 0) {
          setTimeLeft(data.quiz.timeLimit * 60);
        }
      } catch { toast.error('Quiz not found'); }
      setLoading(false);
    };
    load();
  }, [quizId]);

  useEffect(() => {
    if (timeLeft === null || submitted) return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    timerRef.current = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [timeLeft, submitted]);

  const handleAnswer = (qIndex, optionText) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qIndex]: optionText }));
  };

  const handleSubmit = async () => {
    clearInterval(timerRef.current);
    const answersArray = quiz.questions.map((_, i) => answers[i] || '');
    setLoading(true);
    try {
      const { data } = await quizAPI.submit(quizId, { answers: answersArray });
      setResults(data);
      setSubmitted(true);
    } catch { toast.error('Submission failed'); }
    setLoading(false);
  };

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!quiz) return <div className="page-loader"><p>Quiz not found</p></div>;

  if (submitted && results) {
    return (
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '48px 24px' }}>
        <div className="card" style={{ padding: 40, textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>{results.passed ? '🎉' : '😔'}</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, marginBottom: 8 }}>
            {results.passed ? 'Quiz Passed!' : 'Quiz Failed'}
          </h1>
          <div style={{ fontSize: 72, fontFamily: 'var(--font-display)', fontWeight: 800, background: results.passed ? 'var(--gradient-green)' : 'var(--gradient-gold)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 16 }}>
            {results.score}%
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18 }}>
            {results.correct} / {results.total} correct
          </p>
          <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>
            Passing score: {quiz.passingScore}%
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
            <button onClick={() => { setSubmitted(false); setAnswers({}); setResults(null); setCurrentQ(0); }} className="btn btn-secondary">
              🔄 Retry
            </button>
            <Link to="/dashboard" className="btn btn-primary">Back to Dashboard</Link>
          </div>
        </div>

        {/* Review */}
        <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 20 }}>Review Answers</h2>
        {results.results?.map((r, i) => (
          <div key={i} className="card" style={{ padding: 24, marginBottom: 16, borderLeft: `3px solid ${r.isCorrect ? 'var(--accent-green)' : 'var(--accent-red)'}` }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <span style={{ fontSize: 20 }}>{r.isCorrect ? '✅' : '❌'}</span>
              <p style={{ fontWeight: 600 }}>Q{i + 1}: {r.question}</p>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 4 }}>
              Your answer: <span style={{ color: r.isCorrect ? 'var(--accent-green)' : 'var(--accent-red)' }}>{r.userAnswer || 'Not answered'}</span>
            </p>
            {!r.isCorrect && (
              <p style={{ color: 'var(--accent-green)', fontSize: 14, marginBottom: 4 }}>
                Correct: {r.correctAnswer}
              </p>
            )}
            {r.explanation && (
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 8, padding: 12, background: 'var(--bg-elevated)', borderRadius: 8 }}>
                💡 {r.explanation}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  }

  const question = quiz.questions[currentQ];
  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / quiz.questions.length) * 100;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24 }}>{quiz.title}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
            {quiz.questions.length} questions · Pass: {quiz.passingScore}%
          </p>
        </div>
        {timeLeft !== null && (
          <div style={{ padding: '12px 20px', background: timeLeft < 60 ? 'rgba(239,68,68,0.15)' : 'var(--bg-elevated)', border: `1px solid ${timeLeft < 60 ? 'var(--accent-red)' : 'var(--border-light)'}`, borderRadius: 'var(--radius)', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontFamily: 'var(--font-display)', fontWeight: 800, color: timeLeft < 60 ? 'var(--accent-red)' : 'var(--text-primary)' }}>
              {formatTime(timeLeft)}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>remaining</div>
          </div>
        )}
      </div>

      {/* Overall progress */}
      <div className="progress-bar" style={{ marginBottom: 8 }}>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>
        {answeredCount} of {quiz.questions.length} answered
      </p>

      {/* Question navigation */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 24 }}>
        {quiz.questions.map((_, i) => (
          <button key={i} onClick={() => setCurrentQ(i)}
            style={{ width: 36, height: 36, borderRadius: 8, border: `2px solid ${currentQ === i ? 'var(--accent-primary)' : answers[i] ? 'var(--accent-green)' : 'var(--border-light)'}`, background: currentQ === i ? 'var(--accent-primary)' : answers[i] ? 'rgba(16,185,129,0.15)' : 'transparent', color: currentQ === i ? 'white' : 'var(--text-secondary)', cursor: 'pointer', fontWeight: 600, fontSize: 13, transition: 'all 0.2s' }}>
            {i + 1}
          </button>
        ))}
      </div>

      {/* Current Question */}
      <div className="card" style={{ padding: 32 }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>Question {currentQ + 1} of {quiz.questions.length}</p>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 24, lineHeight: 1.4 }}>{question.question}</h2>

        <div>
          {question.options?.map((opt, oi) => (
            <div key={oi} className={`quiz-option ${answers[currentQ] === opt.text ? 'selected' : ''}`}
              onClick={() => handleAnswer(currentQ, opt.text)}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', border: `2px solid ${answers[currentQ] === opt.text ? 'var(--accent-primary)' : 'var(--border-light)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {answers[currentQ] === opt.text && <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--accent-primary)' }} />}
                </div>
                <span>{opt.text}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32 }}>
          <button onClick={() => setCurrentQ(Math.max(0, currentQ - 1))} className="btn btn-secondary" disabled={currentQ === 0}>
            ← Previous
          </button>
          <div style={{ display: 'flex', gap: 12 }}>
            {currentQ < quiz.questions.length - 1 ? (
              <button onClick={() => setCurrentQ(currentQ + 1)} className="btn btn-primary">
                Next →
              </button>
            ) : (
              <button onClick={handleSubmit} className="btn btn-gold" disabled={loading}>
                {loading ? 'Submitting...' : `Submit Quiz (${answeredCount}/${quiz.questions.length})`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
