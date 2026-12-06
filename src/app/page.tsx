'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpenCheck, BrainCircuit, CalendarDays, Sparkles } from 'lucide-react';

export default function HomePage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: mode, email, password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to sign in');
      router.push('/dashboard'); router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Something went wrong'); }
    finally { setBusy(false); }
  }
  async function demo() {
    setBusy(true); setError('');
    try { const response = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'demo' }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Demo login failed'); router.push('/dashboard'); router.refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Something went wrong'); } finally { setBusy(false); }
  }
  return <main className="auth-shell"><section className="auth-art"><div className="brand"><div className="brand-mark"><Sparkles size={20}/></div>campuspilot<span>AI</span></div><div className="hero-copy"><div className="eyebrow"><span className="live-dot"/> YOUR SEMESTER, IN CONTROL</div><h1>Make room for<br/><em>your best work.</em></h1><p>Your AI-powered academic co-pilot turns syllabi into a plan you can actually follow.</p><div className="feature-pills"><span><CalendarDays size={15}/> Smart study plans</span><span><BrainCircuit size={15}/> AI quizzes</span><span><BookOpenCheck size={15}/> Cram mode</span></div></div><div className="orb orb-one"/><div className="orb orb-two"/><div className="art-footer">BUILT FOR THE WAY YOU LEARN <span>✦</span> 2026</div></section><section className="auth-panel"><div className="auth-card"><div className="mobile-brand brand"><div className="brand-mark"><Sparkles size={18}/></div>campuspilot<span>AI</span></div><div className="eyebrow">WELCOME {mode === 'login' ? 'BACK' : 'ABOARD'}</div><h2>{mode === 'login' ? 'Pick up where you left off.' : 'Your next chapter starts here.'}</h2><p className="muted">{mode === 'login' ? 'Sign in to your workspace.' : 'Create your free student workspace.'}</p><form onSubmit={submit} className="auth-form"><label>Email address<input type="email" autoComplete="email" placeholder="you@university.edu" value={email} onChange={e => setEmail(e.target.value)} required/></label><label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="At least 8 characters" value={password} onChange={e => setPassword(e.target.value)} minLength={8} required/></label>{error && <div className="error-message">{error}</div>}<button className="primary-button" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}<ArrowRight size={17}/></button></form><div className="divider"><span/>OR TRY IT OUT<span/></div><button className="demo-button" onClick={demo} disabled={busy}><Sparkles size={16}/> {busy ? 'Opening demo…' : 'One-click judge demo'}<span>↗</span></button><div className="switch-mode">{mode === 'login' ? 'New to CampusPilot?' : 'Already have an account?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></div><p className="privacy-note">Free to use · Your data stays yours</p></div></section></main>;
}
