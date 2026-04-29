import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useParams } from 'react-router-dom';
import { paymentAPI, certAPI } from '../utils/api';

export function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const courseId = searchParams.get('courseId');
  const [status, setStatus] = useState('verifying');

  useEffect(() => {
    const verify = async () => {
      if (!sessionId) { setStatus('error'); return; }
      try {
        const { data } = await paymentAPI.verify(sessionId);
        setStatus(data.payment === 'paid' ? 'success' : 'pending');
      } catch { setStatus('error'); }
    };
    verify();
  }, [sessionId]);

  return (
    <div className="flex-center" style={{ minHeight: 'calc(100vh - 70px)', padding: 24 }}>
      <div className="card" style={{ padding: 60, maxWidth: 500, width: '100%', textAlign: 'center' }}>
        {status === 'verifying' && <><div className="spinner" style={{ margin: '0 auto 24px' }} /><p>Verifying payment...</p></>}
        {status === 'success' && (
          <>
            <div style={{ fontSize: 72, marginBottom: 24 }}>🎉</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 12 }}>Payment Successful!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>You're now enrolled. Start learning right away!</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              {courseId && <Link to={`/learn/${courseId}`} className="btn btn-primary">Start Learning →</Link>}
              <Link to="/dashboard" className="btn btn-secondary">Dashboard</Link>
            </div>
          </>
        )}
        {(status === 'error' || status === 'pending') && (
          <>
            <div style={{ fontSize: 72, marginBottom: 24 }}>⚠️</div>
            <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 12 }}>Payment Issue</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Your payment may still be processing. Check your dashboard.</p>
            <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
          </>
        )}
      </div>
    </div>
  );
}

export function VerifyCert() {
  const { certId } = useParams();
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [valid, setValid] = useState(false);

  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await certAPI.verify(certId);
        setCert(data.certificate);
        setValid(data.valid);
      } catch { setValid(false); }
      setLoading(false);
    };
    verify();
  }, [certId]);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="flex-center" style={{ minHeight: 'calc(100vh - 70px)', padding: 24 }}>
      <div className="card" style={{ padding: 60, maxWidth: 500, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 72, marginBottom: 24 }}>{valid ? '✅' : '❌'}</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 12 }}>
          {valid ? 'Certificate Valid' : 'Certificate Not Found'}
        </h2>
        {valid && cert && (
          <div style={{ marginTop: 24 }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>Issued to</p>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 16 }}>{cert.user?.name}</p>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>Course completed</p>
            <p style={{ fontWeight: 700, marginBottom: 16 }}>{cert.course?.title}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Issued on {new Date(cert.issuedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 8 }}>ID: {certId}</p>
          </div>
        )}
        {!valid && <p style={{ color: 'var(--text-secondary)' }}>This certificate ID is invalid or does not exist.</p>}
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="flex-center" style={{ minHeight: 'calc(100vh - 70px)', flexDirection: 'column', gap: 16, padding: 24 }}>
      <div style={{ fontSize: 80 }}>🔍</div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40 }}>404 – Page Not Found</h1>
      <p style={{ color: 'var(--text-secondary)' }}>This page doesn't exist or was moved.</p>
      <Link to="/" className="btn btn-primary btn-lg">Go Home</Link>
    </div>
  );
}

export default PaymentSuccess;
