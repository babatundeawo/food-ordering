import { Link } from 'react-router-dom';
import { useTitle } from '../services/hooks.js';

export default function NotFound() {
  useTitle('Page not found');
  return (
    <div className="container section narrow"><div className="empty">
      <p><strong>That page is not on the menu.</strong></p>
      <p className="muted">The link may be old or mistyped.</p>
      <Link className="btn primary" to="/">Go home</Link>
    </div></div>
  );
}
