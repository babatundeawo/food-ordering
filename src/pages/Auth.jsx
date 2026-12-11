import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, authMessage } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useTitle } from '../services/hooks.js';

const COPY = {
  login: { title: 'Log in', cta: 'Log in' },
  register: { title: 'Create your account', cta: 'Create account' },
  reset: { title: 'Reset your password', cta: 'Send reset link' },
};

export default function AuthPage({ mode }) {
  useTitle(COPY[mode].title);
  const { user, login, register, loginGoogle, reset } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const toast = useToast();
  const from = loc.state?.from || '/menu';
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) nav(from, { replace: true }); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      if (mode === 'login') await login(f.email, f.password);
      else if (mode === 'register') {
        if (f.name.trim().length < 2) throw { code: 'app/name' };
        await register({ name: f.name.trim(), email: f.email.trim(), password: f.password });
      } else {
        await reset(f.email.trim());
        toast('If that email has an account, a reset link is on its way. Check spam too.', 'ok');
      }
    } catch (x) { setErr(authMessage(x)); } finally { setBusy(false); }
  }
  async function google() {
    setErr('');
    try { await loginGoogle(); } catch (x) { setErr(authMessage(x)); }
  }

  return (
    <div className="container section auth">
      <h1>{COPY[mode].title}</h1>
      <form onSubmit={submit} className="stack" noValidate>
        {mode === 'register' && <label className="field">Your name<input value={f.name} onChange={set('name')} autoComplete="name" required maxLength={80} /></label>}
        <label className="field">Email<input type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></label>
        {mode !== 'reset' && (
          <label className="field">Password
            <input type="password" value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={6} />
            {mode === 'register' && <small className="muted">At least 6 characters.</small>}
          </label>
        )}
        {err && <p className="banner error" role="alert">{err}</p>}
        <button className="btn primary block" disabled={busy}>{busy ? 'Please wait…' : COPY[mode].cta}</button>
      </form>
      {mode !== 'reset' && (
        <>
          <p className="or">or</p>
          <button type="button" className="btn ghost block" onClick={google}>Continue with Google</button>
        </>
      )}
      <p className="auth-links">
        {mode === 'login' && <><Link to="/register" state={loc.state}>Create an account</Link><Link to="/reset" state={loc.state}>Forgot password?</Link></>}
        {mode === 'register' && <Link to="/login" state={loc.state}>I already have an account</Link>}
        {mode === 'reset' && <Link to="/login" state={loc.state}>Back to log in</Link>}
      </p>
    </div>
  );
}
