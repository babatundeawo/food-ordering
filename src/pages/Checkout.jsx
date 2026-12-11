import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { calcTotals, money, newId, round2 } from '../services/format.js';
import { useTitle } from '../services/hooks.js';
import { PageSkeleton } from '../components/Skeleton.jsx';

const KEY = 'bukka.orderKey';
const getKey = () => { try { let k = sessionStorage.getItem(KEY); if (!k) { k = newId(); sessionStorage.setItem(KEY, k); } return k; } catch { return newId(); } };
const dropKey = () => { try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } };

export default function Checkout() {
  useTitle('Checkout');
  const { user, profile } = useAuth();
  const { lines, ready, clear } = useCart();
  const { settings } = useStore();
  const nav = useNavigate();
  const [form, setForm] = useState({ customerName: '', phone: '', address: '', instructions: '', paymentMethod: 'cod' });
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm((f) => ({
      ...f,
      customerName: f.customerName || profile?.name || user?.displayName || '',
      phone: f.phone || profile?.phone || '',
      address: f.address || profile?.address || '',
    }));
  }, [profile, user]);

  if (!ready) return <PageSkeleton />;
  const okLines = lines.filter((l) => l.ok && l.item);
  const bad = lines.filter((l) => !l.ok);
  const subtotal = round2(okLines.reduce((s, l) => s + l.item.price * l.qty, 0));
  const totals = calcTotals(subtotal, settings, coupon);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (lines.length === 0) {
    return <div className="container section narrow"><div className="empty"><p><strong>Your cart is empty.</strong></p><Link className="btn primary" to="/menu">Browse the menu</Link></div></div>;
  }

  async function applyCoupon() {
    const c = code.trim().toUpperCase();
    if (!c) return;
    setCouponMsg('');
    try {
      const s = await getDoc(doc(db, 'coupons', c));
      const d = s.exists() ? s.data() : null;
      if (!d || !d.active) { setCoupon(null); setCouponMsg('That code is not valid.'); return; }
      if (subtotal < (d.minOrder || 0)) { setCoupon(null); setCouponMsg(`Spend at least ${money(d.minOrder)} to use this code.`); return; }
      setCoupon({ ...d, code: c });
      setCouponMsg(`Code applied: ${d.label || c}`);
    } catch {
      setCouponMsg('Could not check the code. Try again.');
    }
  }

  async function place(e) {
    e.preventDefault();
    setError('');
    if (!navigator.onLine) return setError('You are offline. Connect to the internet to place your order.');
    if (!settings.acceptingOrders) return setError('We are not taking orders right now.');
    if (bad.length) return setError('Remove the unavailable items from your cart first.');
    if (settings.minOrder > 0 && subtotal < settings.minOrder) return setError(`The minimum order is ${money(settings.minOrder)}.`);
    const phone = form.phone.trim();
    if (!/^[+0-9 ()-]{6,30}$/.test(phone)) return setError('Enter a valid phone number.');
    if (form.address.trim().length < 5) return setError('Enter your full delivery address.');
    if (form.customerName.trim().length < 2) return setError('Enter your name.');
    setBusy(true);
    try {
      const key = getKey();
      const ref = doc(db, 'orders', key);
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        await setDoc(ref, {
          userId: user.uid,
          customerName: form.customerName.trim(),
          phone,
          address: form.address.trim(),
          instructions: form.instructions.trim(),
          paymentMethod: form.paymentMethod,
          items: okLines.map((l) => ({ id: l.id, name: l.item.name, price: l.item.price, qty: l.qty })),
          subtotal: totals.subtotal, discount: totals.discount, tax: totals.tax, deliveryFee: totals.deliveryFee, total: totals.total,
          couponCode: totals.discount > 0 && coupon ? coupon.code : '',
          status: 'placed',
          code: `BK-${key.replace(/-/g, '').slice(0, 6).toUpperCase()}`,
          createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
      }
      dropKey();
      clear();
      nav(`/orders/${key}`, { replace: true, state: { placed: true } });
    } catch {
      setError('We could not place your order. Check your connection and try again. Your cart is safe, and tapping again will not create a second order.');
      setBusy(false);
    }
  }

  return (
    <div className="container section cart-grid">
      <form onSubmit={place} className="stack" noValidate>
        <h1>Checkout</h1>
        {!settings.acceptingOrders && <p className="banner warn" role="alert">We are not taking orders right now.</p>}
        {bad.length > 0 && <p className="banner warn" role="alert">Some items are no longer available. <Link to="/cart">Fix your cart</Link></p>}
        <fieldset className="card-box stack">
          <legend>Delivery details</legend>
          <label className="field">Your name<input value={form.customerName} onChange={set('customerName')} autoComplete="name" required maxLength={80} /></label>
          <label className="field">Phone number<input value={form.phone} onChange={set('phone')} type="tel" inputMode="tel" autoComplete="tel" required maxLength={30} placeholder="0801 234 5678" /></label>
          <label className="field">Delivery address<textarea value={form.address} onChange={set('address')} rows={3} autoComplete="street-address" required maxLength={300} placeholder="House number, street, area, city" /></label>
          <label className="field">Delivery instructions (optional)<textarea value={form.instructions} onChange={set('instructions')} rows={2} maxLength={300} placeholder="Gate colour, landmark, call on arrival…" /></label>
        </fieldset>
        <fieldset className="card-box stack">
          <legend>How will you pay?</legend>
          <label className="radio"><input type="radio" name="pay" checked={form.paymentMethod === 'cod'} onChange={() => setForm({ ...form, paymentMethod: 'cod' })} /> <span><strong>Pay on delivery</strong><small>Cash, transfer or POS when your food arrives.</small></span></label>
          {settings.transferDetails && (
            <label className="radio"><input type="radio" name="pay" checked={form.paymentMethod === 'transfer'} onChange={() => setForm({ ...form, paymentMethod: 'transfer' })} /> <span><strong>Bank transfer</strong><small>Pay by transfer after you order.</small></span></label>
          )}
          {form.paymentMethod === 'transfer' && <p className="note">{settings.transferDetails}</p>}
        </fieldset>
        <div className="card-box stack">
          <label className="field">Coupon code (optional)
            <span className="inline"><input value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" maxLength={40} /><button type="button" className="btn ghost" onClick={applyCoupon}>Apply</button></span>
          </label>
          {couponMsg && <p className="small" role="status">{couponMsg}</p>}
        </div>
        {error && <p className="banner error" role="alert">{error}</p>}
        <button className="btn primary block" disabled={busy || bad.length > 0 || !settings.acceptingOrders}>{busy ? 'Placing order…' : `Place order for ${money(totals.total)}`}</button>
      </form>
      <aside className="summary" aria-label="Order summary">
        <h2>Order summary</h2>
        <ul className="mini">{okLines.map((l) => <li key={l.id}><span>{l.qty} × {l.item.name}</span><span>{money(l.item.price * l.qty)}</span></li>)}</ul>
        <dl>
          <div><dt>Subtotal</dt><dd>{money(totals.subtotal)}</dd></div>
          {totals.discount > 0 && <div><dt>Discount</dt><dd>−{money(totals.discount)}</dd></div>}
          {settings.taxRate > 0 && <div><dt>Tax</dt><dd>{money(totals.tax)}</dd></div>}
          <div><dt>Delivery</dt><dd>{totals.deliveryFee === 0 ? 'Free' : money(totals.deliveryFee)}</dd></div>
          <div className="grand"><dt>Total</dt><dd>{money(totals.total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
