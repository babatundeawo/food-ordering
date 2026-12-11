import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { Tile } from '../components/FoodCard.jsx';
import { calcTotals, money } from '../services/format.js';
import { useTitle } from '../services/hooks.js';
import { PageSkeleton } from '../components/Skeleton.jsx';

export default function Cart() {
  useTitle('Your cart');
  const { lines, ready, subtotal, setQty, remove } = useCart();
  const { settings } = useStore();
  const nav = useNavigate();
  if (!ready) return <PageSkeleton />;
  const bad = lines.filter((l) => !l.ok);
  const t = calcTotals(subtotal, settings, null);

  if (lines.length === 0) {
    return (
      <div className="container section narrow">
        <h1>Your cart</h1>
        <div className="empty"><p><strong>Your cart is empty.</strong></p><p className="muted">Add a few dishes and they will wait for you here.</p><Link className="btn primary" to="/menu">Browse the menu</Link></div>
      </div>
    );
  }
  return (
    <div className="container section cart-grid">
      <div>
        <h1>Your cart</h1>
        {bad.length > 0 && <p className="banner warn" role="alert">Some items are no longer available. Remove them to continue.</p>}
        <ul className="lines">
          {lines.map((l) => (
            <li key={l.id} className={l.ok ? '' : 'bad'}>
              {l.item ? <Tile item={l.item} /> : <div className="tile emoji" aria-hidden="true"><span>🍽️</span></div>}
              <div className="grow">
                <strong>{l.item ? l.item.name : 'Removed item'}</strong>
                <p className="muted small">{l.ok ? money(l.item.price) : 'No longer available'}</p>
                {l.ok && (
                  <div className="stepper" role="group" aria-label={`Quantity of ${l.item.name}`}>
                    <button type="button" onClick={() => setQty(l.id, l.qty - 1)} aria-label={`Remove one ${l.item.name}`}>−</button>
                    <output>{l.qty}</output>
                    <button type="button" onClick={() => setQty(l.id, l.qty + 1)} aria-label={`Add one more ${l.item.name}`}>+</button>
                  </div>
                )}
              </div>
              <div className="line-end">
                {l.ok && <strong>{money(l.item.price * l.qty)}</strong>}
                <button type="button" className="linklike danger" onClick={() => remove(l.id)} aria-label={`Remove ${l.item ? l.item.name : 'item'} from cart`}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <aside className="summary" aria-label="Order total">
        <h2>Total</h2>
        <dl>
          <div><dt>Subtotal</dt><dd>{money(t.subtotal)}</dd></div>
          {settings.taxRate > 0 && <div><dt>Tax</dt><dd>{money(t.tax)}</dd></div>}
          <div><dt>Delivery</dt><dd>{t.deliveryFee === 0 ? 'Free' : money(t.deliveryFee)}</dd></div>
          <div className="grand"><dt>Estimated total</dt><dd>{money(t.total)}</dd></div>
        </dl>
        <p className="muted small">Coupon codes are applied at checkout.</p>
        <button type="button" className="btn primary block" disabled={bad.length > 0} onClick={() => nav('/checkout')}>Go to checkout</button>
      </aside>
    </div>
  );
}
