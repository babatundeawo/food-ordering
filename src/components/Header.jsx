import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';

const Logo = () => (
  <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><circle cx="16" cy="18" r="11" fill="#1F7A4D" /><circle cx="16" cy="18" r="7" fill="#F5F7F1" /><circle cx="16" cy="18" r="3" fill="#C4271F" /><path d="M10 4c-1 2 1 3 0 5M16 3c-1 2 1 3 0 5M22 4c-1 2 1 3 0 5" fill="none" stroke="#FFC857" strokeWidth="1.8" strokeLinecap="round" /></svg>
);

export default function Header() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const { settings } = useStore();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();
  const box = useRef(null);

  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onClick = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); };
  }, [open]);

  return (
    <header className="topbar">
      <a className="skip" href="#/" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <div className="container bar">
        <Link to="/" className="brand" aria-label={`${settings.storeName} home`}><Logo /><span>{settings.storeName}</span></Link>
        <nav className="desk-nav" aria-label="Main">
          <NavLink to="/menu">Menu</NavLink>
          {user && <NavLink to="/orders">My orders</NavLink>}
          {user && <NavLink to="/favorites">Favourites</NavLink>}
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="bar-right">
          <Link to="/cart" className="cart-link" aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 4h2l2.4 11h10.3L20 8H7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="9" cy="19.5" r="1.5" fill="currentColor" /><circle cx="17" cy="19.5" r="1.5" fill="currentColor" /></svg>
            {count > 0 && <span className="count">{count}</span>}
          </Link>
          {user ? (
            <div className="acct" ref={box}>
              <button type="button" className="btn ghost sm" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)}>
                {(user.displayName || user.email || 'Account').split(' ')[0]}
              </button>
              {open && (
                <div className="dropdown">
                  <Link to="/profile">My profile</Link>
                  <Link to="/orders">My orders</Link>
                  <Link to="/favorites">Favourites</Link>
                  {isAdmin && <Link to="/admin">Admin dashboard</Link>}
                  <button type="button" onClick={async () => { await logout(); nav('/'); }}>Log out</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn primary sm">Log in</Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function BottomNav() {
  const { count } = useCart();
  const { user } = useAuth();
  const items = [
    ['/', 'Home', 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
    ['/menu', 'Menu', 'M5 3v7a3 3 0 0 0 3 3v8M8 3v7M11 3v7a3 3 0 0 1-3 3M17 3c-2 2-3 5-3 8h3v10'],
    ['/cart', 'Cart', 'M3 4h2l2.4 11h10.3L20 8H7'],
    ['/orders', 'Orders', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'],
    [user ? '/profile' : '/login', user ? 'Account' : 'Log in', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6'],
  ];
  return (
    <nav className="bottom-nav" aria-label="Quick links">
      {items.map(([to, label, d]) => (
        <NavLink key={label} to={to} end={to === '/'} className="bn">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>{label}</span>
          {label === 'Cart' && count > 0 && <span className="count">{count}</span>}
        </NavLink>
      ))}
    </nav>
  );
}
