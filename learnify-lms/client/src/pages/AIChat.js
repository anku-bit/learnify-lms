import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { aiAPI } from '../utils/api';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

const SUGGESTED_QUESTIONS = [
  'Explain React hooks with an example',
  'What is Big O notation?',
  'How does JWT authentication work?',
  'Difference between SQL and NoSQL',
  'What is machine learning?',
  'Explain async/await in JavaScript',
];

export default function AIChat() {
  const [searchParams] = useSearchParams();
  const courseContext = searchParams.get('context') || '';
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      content: `Hi! I'm your AI tutor powered by GPT. ${courseContext ? `I can see you're studying **${courseContext}**. ` : ''}Ask me anything — concepts, code, explanations, or practice problems! 🚀`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const question = text || input.trim();
    if (!question) return;

    const userMsg = { role: 'user', content: question };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const history = messages
      .filter(m => m.role !== 'ai' || messages.indexOf(m) > 0)
      .map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.content }));

    try {
      const { data } = await aiAPI.solveDoubt({
        question,
        courseContext,
        conversationHistory: history
      });
      setMessages(prev => [...prev, { role: 'ai', content: data.answer }]);
    } catch (err) {
      toast.error('AI tutor unavailable. Check your API key.');
      setMessages(prev => [...prev, { role: 'ai', content: 'Sorry, I encountered an error. Please try again.' }]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([{ role: 'ai', content: "Chat cleared! Ask me anything. 🤖" }]);
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px', minHeight: 'calc(100vh - 70px)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 4 }}>
            🤖 AI Doubt Solver
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Powered by GPT · Ask anything about your studies
            {courseContext && <span className="badge badge-primary" style={{ marginLeft: 12 }}>{courseContext}</span>}
          </p>
        </div>
        <button onClick={clearChat} className="btn btn-secondary btn-sm">🗑 Clear</button>
      </div>

      {/* Suggested Questions */}
      {messages.length <= 1 && (
        <div style={{ marginBottom: 20 }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 12 }}>Try asking:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SUGGESTED_QUESTIONS.map(q => (
              <button key={q} onClick={() => sendMessage(q)}
                className="badge badge-primary"
                style={{ cursor: 'pointer', border: '1px solid var(--accent-primary)', padding: '8px 14px', fontSize: 13 }}>
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat Container */}
      <div className="chat-container">
        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-message ${msg.role}`}>
              {msg.role === 'ai' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🤖</div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>AI Tutor</span>
                </div>
              )}
              <div className="chat-bubble">
                {msg.role === 'ai'
                  ? <ReactMarkdown
                      components={{
                        code: ({ node, inline, children, ...props }) => (
                          inline
                            ? <code style={{ background: 'rgba(99,102,241,0.2)', padding: '2px 6px', borderRadius: 4, fontSize: 13 }} {...props}>{children}</code>
                            : <pre style={{ background: 'var(--bg-primary)', padding: 16, borderRadius: 8, overflow: 'auto', fontSize: 13, marginTop: 8 }}><code {...props}>{children}</code></pre>
                        )
                      }}
                    >{msg.content}</ReactMarkdown>
                  : msg.content
                }
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-message ai">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🤖</div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>AI Tutor</span>
              </div>
              <div className="chat-bubble">
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-primary)', animation: `bounce 1.2s ease infinite`, animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
                <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }`}</style>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="chat-input-area">
          <textarea
            rows={2}
            placeholder="Ask anything... (Shift+Enter for new line, Enter to send)"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            style={{ flex: 1, resize: 'none', fontSize: 14 }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="btn btn-primary"
            style={{ alignSelf: 'flex-end', padding: '10px 20px' }}
          >
            {loading ? '⏳' : '↗ Send'}
          </button>
        </div>
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 12, textAlign: 'center' }}>
        AI responses may not always be accurate. Verify important information. · Powered by OpenAI GPT
      </p>
    </div>
  );
}
