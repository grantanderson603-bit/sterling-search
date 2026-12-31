'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { Icon } from '@/components/ui/Icon';

const inputStyle: React.CSSProperties = {
  height: 38, padding: '0 12px', border: '0.5px solid var(--line)', background: 'var(--bg)',
  fontFamily: 'var(--font-mono)', fontSize: 12, outline: 'none',
};

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (password.length < 8) { setErr('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErr(data.error || 'Could not create your account. Please try again.');
        setLoading(false);
        return;
      }
      const login = await signIn('credentials', { email, password, redirect: false });
      if (login?.error) {
        // Account exists now; send them to sign in by hand.
        window.location.assign('/login');
        return;
      }
      window.location.assign('/');
    } catch {
      setErr('Could not reach the server. Check your connection and try again.');
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420, background: 'var(--paper)', border: '0.5px solid var(--line-soft)' }}>
        <div style={{ padding: '24px 28px', borderBottom: '0.5px solid var(--line-soft)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="sb-mark">S</div>
          <div>
            <div className="mono uppercase tiny dim">STERLING SEARCH</div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22 }}>Create your account.</div>
          </div>
        </div>
        <form onSubmit={submit} style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="mono uppercase tiny dim">Name</span>
            <input type="text" autoComplete="name" required maxLength={80} value={name} onChange={e => setName(e.target.value)} style={inputStyle} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="mono uppercase tiny dim">Email</span>
            <input type="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} required value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="mono uppercase tiny dim">Password (8+ characters)</span>
            <input type={showPw ? 'text' : 'password'} autoComplete="new-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} />
          </label>
          <label className="mono dim" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, cursor: 'pointer' }}>
            <input type="checkbox" checked={showPw} onChange={e => setShowPw(e.target.checked)} /> Show password
          </label>
          {err && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--signal)' }}>{err}</div>
          )}
          <button type="submit" disabled={loading} className="btn accent" style={{ height: 40, justifyContent: 'center' }}>
            <Icon name="sparkle" size={12} /> {loading ? 'Creating account…' : 'Create account'}
          </button>
          <div className="mono dim" style={{ fontSize: 10.5, textAlign: 'center', marginTop: 6 }}>
            Already have an account? <a href="/login" style={{ color: 'inherit', textDecoration: 'underline' }}>Sign in</a>
          </div>
        </form>
      </div>
    </div>
  );
}
