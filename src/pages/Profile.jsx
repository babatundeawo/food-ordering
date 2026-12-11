import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useTitle } from '../services/hooks.js';

export default function Profile() {
  useTitle('My profile');
  const { user, profile, saveProfile, resendVerification } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ name: '', phone: '', address: '' });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setF({ name: profile?.name || user?.displayName || '', phone: profile?.phone || '', address: profile?.address || '' });
  }, [profile, user]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    if (f.name.trim().length < 2) { toast('Enter your name.', 'error'); return; }
    setBusy(true);
    try { await saveProfile({ name: f.name.trim(), phone: f.phone.trim(), address: f.address.trim() }); toast('Profile saved.', 'ok'); }
    catch { toast('Could not save your profile. Try again.', 'error'); }
    finally { setBusy(false); }
  }
  return (
    <div className="container section narrow">
      <h1>My profile</h1>
      <p className="muted">{user.email}</p>
      {!user.emailVerified && (
        <p className="banner warn">Your email is not verified yet. <button type="button" className="linklike strong" onClick={async () => { try { await resendVerification(); toast('Verification email sent.', 'ok'); } catch { toast('Try again in a few minutes.', 'error'); } }}>Send the email again</button></p>
      )}
      <form onSubmit={save} className="stack">
        <label className="field">Name<input value={f.name} onChange={set('name')} autoComplete="name" maxLength={80} /></label>
        <label className="field">Phone number<input value={f.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" maxLength={30} /></label>
        <label className="field">Default delivery address<textarea value={f.address} onChange={set('address')} rows={3} autoComplete="street-address" maxLength={300} /></label>
        <button className="btn primary" disabled={busy}>Save changes</button>
      </form>
    </div>
  );
}
