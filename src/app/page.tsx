'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpenCheck, BrainCircuit, CalendarDays, Sparkles } from 'lucide-react';

export default function HomePage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: mode, username, password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to sign in');
      router.push('/dashboard'); router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Something went wrong'); }
    finally { setBusy(false); }
  }

  async function demo() {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'demo' }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Demo login failed');
      router.push('/dashboard'); router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Something went wrong'); }
    finally { setBusy(false); }
  }

  return <main className="auth-shell"><section className="auth-art"><div className="brand"><div className="brand-mark"><Sparkles size={20}/></div>campuspilot<span>AI</span></div><div className="hero-copy"><div className="eyebrow"><BrainCircuit size={15}/> Smart study planning</div><h1>Plan less.<br/><em>Achieve more.</em></h1><p>Turn your syllabus into a focused, achievable study plan.</p></div><div className="feature-row"><div><BookOpenCheck/><span>Study plans</span></div><div><CalendarDays/><span>Smart schedule</span></div></div></section>
  <section className="auth-panel"><div className="auth-card"><div className="auth-title"><h2>{mode === 'login' ? 'Welcome back' : 'Create account'}</h2><p>{mode === 'login' ? 'Sign in to continue' : 'Start planning smarter today'}</p></div>
  <form onSubmit={submit}>
    <label htmlFor="username">Username</label>
    <input id="username" name="username" value={username} onChange={event => setUsername(event.target.value)} placeholder="Choose a username" autoComplete="username" required />
    <label htmlFor="password">Password</label>
    <input id="password" name="password" type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Enter your password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required />
    {error && <p className="auth-error">{error}</p>}
    <button className="primary-btn" disabled={busy} type="submit">{busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}<ArrowRight size={18}/></button>
  </form>
  <button className="demo-btn" onClick={demo} disabled={busy}>One-click judge demo</button>
  <button className="switch-btn" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}</button>
  </div></section></main>;
}
