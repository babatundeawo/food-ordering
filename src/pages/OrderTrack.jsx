import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase.js';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { STATUSES, fmtDate, money, statusLabel } from '../services/format.js';
import { useTitle } from '../services/hooks.js';
import { PageSkeleton } from '../components/Skeleton.jsx';
import FoodModal from '../components/FoodModal.jsx';

export default function OrderTrack() {
  const { id } = useParams();
  const loc = useLocation();
  const toast = useToast();
  const { menuMap, settings } = useStore();
  const [order, setOrder] = useState(undefined);
  const [rate, setRate] = useState(null);
  useTitle(order ? `Order ${order.code}` : 'Order');

  useEffect(() => onSnapshot(doc(db, 'orders', id), (s) => setOrder(s.exists() ? { id: s.id, ...s.data() } : null), () => setOrder(null)), [id]);

  if (order === undefined) return <PageSkeleton />;
  if (order === null) {
    return <div className="container section narrow"><div className="empty"><p><strong>We could not find that order.</strong></p><p className="muted">It may belong to another account.</p><Link className="btn primary" to="/orders">My orders</Link></div></div>;
  }
  const idx = STATUSES.findIndex((s) => s.key === order.status);
  const cancelled = order.status === 'cancelled';

  async function cancel() {
    if (!window.confirm('Cancel this order?')) return;
    try { await updateDoc(doc(db, 'orders', id), { status: 'cancelled', updatedAt: serverTimestamp() }); toast('Order cancelled.', 'ok'); }
    catch { toast('Could not cancel. The kitchen may have started already.', 'error'); }
  }

  return (
    <div className="container section narrow">
      {loc.state?.placed && <p className="banner ok" role="status"><strong>Order confirmed.</strong> Your order number is {order.code}. Keep this page open to follow it live.</p>}
      <h1>Order {order.code}</h1>
      <p className="muted">Placed {fmtDate(order.createdAt)}</p>

      {cancelled ? (
        <p className="banner error" role="status">This order was cancelled.</p>
      ) : (
        <div className="route" style={{ '--p': Math.max(idx, 0) / (STATUSES.length - 1) }} role="img" aria-label={`Order status: ${statusLabel(order.status)}`}>
          <div className="rail"><div className="rail-fill" /><span className="rider" aria-hidden="true">🛵</span></div>
          <ol>
            {STATUSES.map((s, i) => (
              <li key={s.key} className={i < idx ? 'done' : i === idx ? 'now' : ''}>
                <span className="node" aria-hidden="true">{s.icon}</span>
                <span>{s.label}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {!cancelled && order.status === 'placed' && <p className="muted small">The kitchen will confirm your order shortly. You can cancel until it starts.</p>}

      <section className="card-box">
        <h2>Items</h2>
        <ul className="mini">
          {order.items.map((it) => (
            <li key={it.id}>
              <span>{it.qty} × {it.name}</span>
              <span>{money(it.price * it.qty)}
                {order.status === 'delivered' && menuMap.get(it.id) && <button type="button" className="linklike strong" onClick={() => setRate(menuMap.get(it.id))}> Rate</button>}
              </span>
            </li>
          ))}
        </ul>
        <dl>
          <div><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
          {order.discount > 0 && <div><dt>Discount {order.couponCode && `(${order.couponCode})`}</dt><dd>−{money(order.discount)}</dd></div>}
          {order.tax > 0 && <div><dt>Tax</dt><dd>{money(order.tax)}</dd></div>}
          <div><dt>Delivery</dt><dd>{order.deliveryFee === 0 ? 'Free' : money(order.deliveryFee)}</dd></div>
          <div className="grand"><dt>Total</dt><dd>{money(order.total)}</dd></div>
        </dl>
      </section>
      <section className="card-box">
        <h2>Delivery</h2>
        <p>{order.customerName}<br />{order.phone}<br />{order.address}</p>
        {order.instructions && <p className="muted">Note: {order.instructions}</p>}
        <p><strong>Payment:</strong> {order.paymentMethod === 'transfer' ? 'Bank transfer' : 'Pay on delivery'}</p>
        {order.paymentMethod === 'transfer' && settings.transferDetails && <p className="note">{settings.transferDetails}</p>}
      </section>
      {order.status === 'placed' && <button type="button" className="btn ghost danger" onClick={cancel}>Cancel order</button>}
      {rate && <FoodModal item={rate} onClose={() => setRate(null)} />}
    </div>
  );
}
