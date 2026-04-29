import React, { useState, useEffect } from 'react';
import { certAPI, progressAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [completedCourses, setCompletedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(null);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [{ data: certs }, { data: prog }] = await Promise.all([
          certAPI.getMy(),
          progressAPI.getDashboard()
        ]);
        setCertificates(certs.certificates || []);
        const completed = (prog.progresses || []).filter(p => p.isCompleted);
        setCompletedCourses(completed);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const handleGenerate = async (courseId) => {
    setGenerating(courseId);
    try {
      const { data } = await certAPI.generate(courseId);
      setCertificates(prev => {
        const exists = prev.find(c => c._id === data.certificate._id);
        return exists ? prev : [...prev, data.certificate];
      });
      toast.success('Certificate generated! 🏆');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate');
    }
    setGenerating(null);
  };

  const handleDownload = async (certId, courseName) => {
    setDownloading(certId);
    try {
      const { data } = await certAPI.download(certId);
      const url = URL.createObjectURL(new Blob([data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${courseName?.replace(/\s+/g, '-')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Certificate downloaded!');
    } catch {
      toast.error('Download failed');
    }
    setDownloading(null);
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  const certCourseIds = certificates.map(c => c.course?._id?.toString());
  const pendingCourses = completedCourses.filter(p => !certCourseIds.includes(p.course?._id?.toString()));

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, marginBottom: 8 }}>🏆 My Certificates</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 40 }}>Your earned certificates of completion</p>

      {/* Pending - completed courses without cert */}
      {pendingCourses.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 16 }}>
            🎓 Ready to Claim
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {pendingCourses.map(p => (
              <div key={p._id} className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 20, borderLeft: '3px solid var(--accent-gold)' }}>
                <span style={{ fontSize: 32 }}>🎓</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600 }}>{p.course?.title}</p>
                  <p style={{ color: 'var(--accent-green)', fontSize: 13 }}>✅ Course Completed</p>
                </div>
                <button
                  onClick={() => handleGenerate(p.course?._id)}
                  disabled={generating === p.course?._id}
                  className="btn btn-gold"
                >
                  {generating === p.course?._id ? 'Generating...' : '🏆 Get Certificate'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Existing Certificates */}
      {certificates.length === 0 && pendingCourses.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🏆</div>
          <h3 style={{ marginBottom: 12 }}>No certificates yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            Complete courses to earn certificates
          </p>
          <a href="/courses" className="btn btn-primary">Browse Courses</a>
        </div>
      ) : certificates.length > 0 && (
        <>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 20 }}>
            My Certificates ({certificates.length})
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {certificates.map(cert => (
              <div key={cert._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {/* Certificate Preview */}
                <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', padding: 32, textAlign: 'center', borderBottom: '1px solid var(--border)', position: 'relative' }}>
                  <div style={{ position: 'absolute', inset: 8, border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, pointerEvents: 'none' }} />
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🏆</div>
                  <p style={{ color: '#f59e0b', fontSize: 11, fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>CERTIFICATE OF COMPLETION</p>
                  <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 4 }}>This certifies that</p>
                  <p style={{ color: '#f59e0b', fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 4 }}>
                    {/* Will be populated when populated */}
                    Certified Graduate
                  </p>
                  <p style={{ color: '#e2e8f0', fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700 }}>
                    {cert.course?.title || 'Course'}
                  </p>
                </div>

                <div style={{ padding: 20 }}>
                  <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 2 }}>CATEGORY</p>
                      <span className="badge badge-primary">{cert.course?.category || 'General'}</span>
                    </div>
                    <div>
                      <p style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 2 }}>ISSUED</p>
                      <p style={{ fontSize: 13, fontWeight: 600 }}>{new Date(cert.issuedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                  </div>

                  <p style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 12, wordBreak: 'break-all' }}>
                    ID: {cert.certificateId}
                  </p>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => handleDownload(cert._id, cert.course?.title)}
                      disabled={downloading === cert._id}
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                    >
                      {downloading === cert._id ? '⏳ Downloading...' : '⬇ Download PDF'}
                    </button>
                    <button
                      onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/verify/${cert.certificateId}`); toast.success('Verification link copied!'); }}
                      className="btn btn-secondary btn-sm"
                    >
                      🔗 Share
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Verify section */}
      <div className="card" style={{ padding: 24, marginTop: 40 }}>
        <h3 style={{ marginBottom: 12 }}>🔍 Verify a Certificate</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>
          Check if a certificate is valid using its certificate ID
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <input id="verifyInput" placeholder="Enter Certificate ID e.g. CERT-1234567890-ABCDEF" style={{ flex: 1 }} />
          <button className="btn btn-secondary"
            onClick={() => {
              const id = document.getElementById('verifyInput').value.trim();
              if (id) window.open(`/verify/${id}`, '_blank');
            }}>
            Verify
          </button>
        </div>
      </div>
    </div>
  );
}
