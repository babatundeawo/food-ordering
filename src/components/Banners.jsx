import { useEffect, useState } from 'react';
import { useOnline } from '../services/hooks.js';
import { canInstall, isIOS, isStandalone, promptInstall } from '../services/pwa.js';
import { safeGet, safeSet } from '../services/hooks.js';

export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return <div className="banner warn" role="status">You are offline. You can still browse what was loaded, but orders need internet.</div>;
}

export function UpdateToast() {
  const [worker, setWorker] = useState(null);
  useEffect(() => {
    const h = (e) => setWorker(e.detail);
    window.addEventListener('sw-update', h);
    return () => window.removeEventListener('sw-update', h);
  }, []);
  if (!worker) return null;
  return (
    <div className="update" role="status">
      <span>A new version is ready.</span>
      <button type="button" className="btn primary sm" onClick={() => worker.postMessage('SKIP_WAITING')}>Refresh</button>
      <button type="button" className="btn ghost sm" onClick={() => setWorker(null)}>Later</button>
    </div>
  );
}

const KEY = 'bukka.install.dismissed';
export function InstallPrompt() {
  const [ready, setReady] = useState(false);
  const [avail, setAvail] = useState(canInstall());
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (isStandalone()) return undefined;
    const last = Number(safeGet(KEY) || 0);
    if (Date.now() - last < 14 * 24 * 3600 * 1000) return undefined;
    const t = setTimeout(() => setReady(true), 25000);
    const on = () => setAvail(true);
    const done = () => setHidden(true);
    window.addEventListener('install-available', on);
    window.addEventListener('install-done', done);
    return () => { clearTimeout(t); window.removeEventListener('install-available', on); window.removeEventListener('install-done', done); };
  }, []);
  const ios = typeof navigator !== 'undefined' && isIOS();
  if (!ready || hidden || (!avail && !ios)) return null;
  const dismiss = () => { safeSet(KEY, String(Date.now())); setHidden(true); };
  return (
    <aside className="install" aria-label="Install Bukka">
      <p><strong>Install Bukka</strong><br />
        {ios ? 'In Safari, tap the Share button, then “Add to Home Screen”.' : 'Add it to your home screen to order faster, even on a weak connection.'}
      </p>
      <div className="row">
        {!ios && <button type="button" className="btn primary sm" onClick={async () => { if (await promptInstall()) setHidden(true); }}>Install</button>}
        <button type="button" className="btn ghost sm" onClick={dismiss}>Not now</button>
      </div>
    </aside>
  );
}

export function SetupNeeded() {
  return (
    <div className="container section setup">
      <h1>One more step: connect Firebase</h1>
      <p>This site is built, but it has not been given its Firebase settings yet, so it cannot load the menu or take orders.</p>
      <ol>
        <li>Follow <strong>docs/FIREBASE_SETUP.md</strong> in the repository to create the Firebase project.</li>
        <li>Add the four secrets named there in GitHub: <strong>Settings, Secrets and variables, Actions</strong>.</li>
        <li>Re-run the <strong>Deploy to GitHub Pages</strong> workflow.</li>
      </ol>
    </div>
  );
}
