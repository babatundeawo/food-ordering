import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../services/firebase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { fmtDate, money, statusLabel, toMillis } from '../services/format.js';
import { useTitle } from '../services/hooks.js';
import { PageSkeleton } from '../components/Skeleton.jsx';

export default function Orders() {
  useTitle('My orders');
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!user) return undefined;
    return onSnapshot(
      query(collection(db, 'orders'), where('userId', '==', user.uid)),
      (s) => setOrders(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))),
      () => { setError('We could not load your orders. Check your connection and refresh.'); setOrders([]); }
    );
  }, [user]);
  if (orders === null) return <PageSkeleton />;
  return (
    <div className="container section narrow">
      <h1>My orders</h1>
      {error && <p className="banner error" role="alert">{error}</p>}
      {orders.length === 0 ? (
        <div className="empty"><p><strong>You have not ordered yet.</strong></p><Link className="btn primary" to="/menu">Browse the menu</Link></div>
      ) : (
        <ul className="orders">
          {orders.map((o) => (
            <li key={o.id}>
              <Link to={`/orders/${o.id}`}>
                <span><strong>{o.code}</strong><small>{fmtDate(o.createdAt)}</small></span>
                <span className={`pill ${o.status}`}>{statusLabel(o.status)}</span>
                <span>{money(o.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
