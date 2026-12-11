import { useEffect, useState } from 'react';
import {
  addDoc, collection, deleteDoc, doc, getDocs, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, writeBatch,
} from 'firebase/firestore';
import { db } from '../services/firebase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { STATUSES, fmtDate, money, statusLabel } from '../services/format.js';
import { SAMPLE_MENU } from '../services/seed.js';
import { useTitle } from '../services/hooks.js';
import { PageSkeleton } from '../components/Skeleton.jsx';

const TABS = [['orders', 'Orders'], ['menu', 'Menu'], ['coupons', 'Coupons'], ['settings', 'Store settings'], ['customers', 'Customers']];

export default function Admin() {
  useTitle('Admin');
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState('orders');
  const [checked, setChecked] = useState(false);
  useEffect(() => { const t = setTimeout(() => setChecked(true), 1500); return () => clearTimeout(t); }, []);
  if (!isAdmin) {
    if (!checked) return <PageSkeleton />;
    return (
      <div className="container section narrow">
        <h1>Admin only</h1>
        <p>This area is for the people who run the restaurant. If that is you, add your account to the admin list as described in <strong>docs/FIREBASE_SETUP.md</strong>. Your account ID is:</p>
        <p><code className="uid">{user?.uid}</code></p>
      </div>
    );
  }
  return (
    <div className="container section">
      <h1>Admin dashboard</h1>
      <div className="tabs" role="tablist" aria-label="Admin sections">
        {TABS.map(([k, label]) => (
          <button key={k} type="button" role="tab" id={`tab-${k}`} aria-selected={tab === k} aria-controls="panel" className={`tab${tab === k ? ' on' : ''}`} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'orders' && <OrdersTab />}
        {tab === 'menu' && <MenuTab />}
        {tab === 'coupons' && <CouponsTab />}
        {tab === 'settings' && <SettingsTab />}
        {tab === 'customers' && <CustomersTab />}
      </div>
    </div>
  );
}

function OrdersTab() {
  const toast = useToast();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('active');
  useEffect(() => onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100)),
    (s) => setOrders(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => { toast('Could not load orders.', 'error'); setOrders([]); }), [toast]);
  if (!orders) return <PageSkeleton />;
  const shown = orders.filter((o) => (filter === 'all' ? true : filter === 'active' ? !['delivered', 'cancelled'].includes(o.status) : o.status === filter));
  const setStatus = async (o, status) => {
    try { await updateDoc(doc(db, 'orders', o.id), { status, updatedAt: serverTimestamp() }); toast(`${o.code}: ${statusLabel(status)}`, 'ok'); }
    catch { toast('Could not update the order.', 'error'); }
  };
  return (
    <>
      <label className="field inline-field">Show
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="active">Open orders</option><option value="all">All (latest 100)</option>
          {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}<option value="cancelled">Cancelled</option>
        </select>
      </label>
      {shown.length === 0 ? <div className="empty"><p><strong>No orders here.</strong></p></div> : (
        <ul className="admin-orders">
          {shown.map((o) => (
            <li key={o.id} className="card-box">
              <div className="row between"><strong>{o.code}</strong><span className={`pill ${o.status}`}>{statusLabel(o.status)}</span></div>
              <p className="muted small">{fmtDate(o.createdAt)}</p>
              <p>{o.customerName}, <a href={`tel:${o.phone.replace(/\s/g, '')}`}>{o.phone}</a><br />{o.address}</p>
              {o.instructions && <p className="muted">Note: {o.instructions}</p>}
              <ul className="mini">{o.items.map((i) => <li key={i.id}><span>{i.qty} × {i.name}</span><span>{money(i.price * i.qty)}</span></li>)}</ul>
              <p><strong>Total {money(o.total)}</strong> ({o.paymentMethod === 'transfer' ? 'bank transfer' : 'pay on delivery'}{o.couponCode ? `, coupon ${o.couponCode}` : ''})</p>
              <label className="field">Status
                <select value={o.status} onChange={(e) => setStatus(o, e.target.value)}>
                  {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const EMPTY = { name: '', category: '', price: '', emoji: '', description: '', imageUrl: '', available: true, featured: false, popular: false };

function MenuTab() {
  const toast = useToast();
  const { menu } = useStore();
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function save(e) {
    e.preventDefault();
    const price = Number(form.price);
    if (!form.name.trim() || !form.category.trim() || !(price >= 0) || form.price === '') { toast('Name, category and a price are required.', 'error'); return; }
    setBusy(true);
    const data = {
      name: form.name.trim(), category: form.category.trim(), price, emoji: form.emoji.trim(), description: form.description.trim(),
      imageUrl: form.imageUrl.trim(), available: !!form.available, featured: !!form.featured, popular: !!form.popular, updatedAt: serverTimestamp(),
    };
    try {
      if (editId) await updateDoc(doc(db, 'menu', editId), data);
      else await addDoc(collection(db, 'menu'), { ...data, createdAt: serverTimestamp() });
      toast(editId ? 'Dish updated.' : 'Dish added.', 'ok');
      setForm(EMPTY); setEditId(null);
    } catch { toast('Could not save the dish.', 'error'); } finally { setBusy(false); }
  }
  const edit = (m) => { setEditId(m.id); setForm({ ...EMPTY, ...m, price: String(m.price) }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const del = async (m) => {
    if (!window.confirm(`Delete ${m.name}?`)) return;
    try { await deleteDoc(doc(db, 'menu', m.id)); toast('Dish deleted.', 'ok'); } catch { toast('Could not delete.', 'error'); }
  };
  const toggle = async (m) => { try { await updateDoc(doc(db, 'menu', m.id), { available: m.available === false, updatedAt: serverTimestamp() }); } catch { toast('Could not update.', 'error'); } };
  async function seed() {
    if (!window.confirm('Add 12 sample dishes? You can edit or delete them afterwards.')) return;
    try {
      const b = writeBatch(db);
      SAMPLE_MENU.forEach((m) => b.set(doc(collection(db, 'menu')), { description: '', imageUrl: '', featured: false, popular: false, ...m, available: true, sample: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
      await b.commit();
      toast('Sample menu added. Check the prices.', 'ok');
    } catch { toast('Could not add the sample menu.', 'error'); }
  }

  return (
    <>
      <form onSubmit={save} className="card-box stack">
        <h2>{editId ? 'Edit dish' : 'Add a dish'}</h2>
        <div className="two">
          <label className="field">Name<input value={form.name} onChange={set('name')} maxLength={80} required /></label>
          <label className="field">Category<input value={form.category} onChange={set('category')} maxLength={40} required placeholder="Rice, Soups, Drinks…" /></label>
          <label className="field">Price (₦)<input value={form.price} onChange={set('price')} type="number" min="0" step="any" inputMode="decimal" required /></label>
          <label className="field">Emoji (shown when there is no photo)<input value={form.emoji} onChange={set('emoji')} maxLength={8} placeholder="🍛" /></label>
        </div>
        <label className="field">Description<textarea value={form.description} onChange={set('description')} rows={2} maxLength={400} /></label>
        <label className="field">Photo link (optional)<input value={form.imageUrl} onChange={set('imageUrl')} type="url" maxLength={500} placeholder="https://…" /></label>
        <div className="row wrap">
          <label className="check"><input type="checkbox" checked={form.available} onChange={set('available')} /> Available</label>
          <label className="check"><input type="checkbox" checked={form.popular} onChange={set('popular')} /> Popular</label>
          <label className="check"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Featured</label>
        </div>
        <div className="row"><button className="btn primary" disabled={busy}>{editId ? 'Save changes' : 'Add dish'}</button>{editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancel</button>}</div>
      </form>
      {menu && menu.length === 0 && <div className="empty"><p><strong>Your menu is empty.</strong></p><button type="button" className="btn ghost" onClick={seed}>Load sample menu</button></div>}
      <ul className="admin-menu">
        {(menu || []).slice().sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name)).map((m) => (
          <li key={m.id} className="card-box row between wrap">
            <span><strong>{m.emoji} {m.name}</strong><br /><small className="muted">{m.category}, {money(m.price)}{m.sample ? ', sample' : ''}</small></span>
            <span className="row wrap">
              <button type="button" className={`btn sm ${m.available === false ? 'ghost' : 'primary'}`} onClick={() => toggle(m)} aria-pressed={m.available !== false}>{m.available === false ? 'Sold out' : 'Available'}</button>
              <button type="button" className="btn ghost sm" onClick={() => edit(m)}>Edit</button>
              <button type="button" className="btn ghost sm danger" onClick={() => del(m)}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function CouponsTab() {
  const toast = useToast();
  const [list, setList] = useState([]);
  const [f, setF] = useState({ code: '', type: 'percent', value: '', minOrder: '', label: '', active: true });
  useEffect(() => onSnapshot(collection(db, 'coupons'), (s) => setList(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {}), []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  async function save(e) {
    e.preventDefault();
    const code = f.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const value = Number(f.value);
    if (!code || !(value > 0) || (f.type === 'percent' && value > 100)) { toast('Enter a code and a valid value.', 'error'); return; }
    try {
      await setDoc(doc(db, 'coupons', code), { code, type: f.type, value, minOrder: Number(f.minOrder) || 0, active: f.active, label: f.label.trim() });
      toast('Coupon saved.', 'ok'); setF({ code: '', type: 'percent', value: '', minOrder: '', label: '', active: true });
    } catch { toast('Could not save the coupon.', 'error'); }
  }
  const del = async (c) => { if (window.confirm(`Delete ${c.id}?`)) { try { await deleteDoc(doc(db, 'coupons', c.id)); } catch { toast('Could not delete.', 'error'); } } };
  return (
    <>
      <form onSubmit={save} className="card-box stack">
        <h2>Add or change a coupon</h2>
        <div className="two">
          <label className="field">Code<input value={f.code} onChange={set('code')} maxLength={30} required placeholder="WELCOME10" /></label>
          <label className="field">Type<select value={f.type} onChange={set('type')}><option value="percent">Percent off</option><option value="fixed">Fixed amount off (₦)</option></select></label>
          <label className="field">Value<input type="number" min="0" step="any" value={f.value} onChange={set('value')} required /></label>
          <label className="field">Minimum order (₦, optional)<input type="number" min="0" step="any" value={f.minOrder} onChange={set('minOrder')} /></label>
        </div>
        <label className="field">Message shown to customers<input value={f.label} onChange={set('label')} maxLength={100} placeholder="10% off your first order" /></label>
        <label className="check"><input type="checkbox" checked={f.active} onChange={set('active')} /> Active</label>
        <button className="btn primary">Save coupon</button>
      </form>
      <ul className="admin-menu">
        {list.map((c) => (
          <li key={c.id} className="card-box row between wrap">
            <span><strong>{c.id}</strong> {c.active ? '' : '(off)'}<br /><small className="muted">{c.type === 'percent' ? `${c.value}% off` : `${money(c.value)} off`}{c.minOrder ? `, min ${money(c.minOrder)}` : ''}</small></span>
            <button type="button" className="btn ghost sm danger" onClick={() => del(c)}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function SettingsTab() {
  const toast = useToast();
  const { settings } = useStore();
  const [f, setF] = useState(null);
  useEffect(() => { setF({ ...settings, taxRate: String(+(settings.taxRate * 100).toFixed(2)) }); }, [settings]);
  if (!f) return null;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  async function save(e) {
    e.preventDefault();
    const rate = Number(f.taxRate);
    if (!(rate >= 0 && rate <= 100)) { toast('Tax must be between 0 and 100.', 'error'); return; }
    try {
      await setDoc(doc(db, 'settings', 'store'), {
        storeName: f.storeName.trim() || 'Bukka', taxRate: rate / 100, deliveryFee: Number(f.deliveryFee) || 0,
        freeDeliveryOver: Number(f.freeDeliveryOver) || 0, minOrder: Number(f.minOrder) || 0, acceptingOrders: !!f.acceptingOrders,
        offerText: f.offerText.trim(), transferDetails: f.transferDetails.trim(), contactPhone: f.contactPhone.trim(), updatedAt: serverTimestamp(),
      });
      toast('Settings saved.', 'ok');
    } catch { toast('Could not save settings.', 'error'); }
  }
  return (
    <form onSubmit={save} className="card-box stack">
      <h2>Store settings</h2>
      <label className="check"><input type="checkbox" checked={!!f.acceptingOrders} onChange={set('acceptingOrders')} /> Taking orders now</label>
      <div className="two">
        <label className="field">Restaurant name<input value={f.storeName} onChange={set('storeName')} maxLength={60} /></label>
        <label className="field">Contact phone<input value={f.contactPhone} onChange={set('contactPhone')} type="tel" maxLength={30} /></label>
        <label className="field">Tax (%). Use 0 if your prices already include tax<input type="number" min="0" max="100" step="any" value={f.taxRate} onChange={set('taxRate')} /></label>
        <label className="field">Delivery fee (₦)<input type="number" min="0" step="any" value={f.deliveryFee} onChange={set('deliveryFee')} /></label>
        <label className="field">Free delivery above (₦, 0 = never)<input type="number" min="0" step="any" value={f.freeDeliveryOver} onChange={set('freeDeliveryOver')} /></label>
        <label className="field">Minimum order (₦)<input type="number" min="0" step="any" value={f.minOrder} onChange={set('minOrder')} /></label>
      </div>
      <label className="field">Special offer banner on the home page (optional)<input value={f.offerText} onChange={set('offerText')} maxLength={200} /></label>
      <label className="field">Bank transfer details (optional; adds a transfer option at checkout)<textarea value={f.transferDetails} onChange={set('transferDetails')} rows={3} maxLength={400} placeholder="Bank name, account number, account name" /></label>
      <button className="btn primary">Save settings</button>
    </form>
  );
}

function CustomersTab() {
  const [users, setUsers] = useState(null);
  const [admins, setAdmins] = useState(new Set());
  useEffect(() => {
    getDocs(query(collection(db, 'users'), limit(200))).then((s) => setUsers(s.docs.map((d) => ({ id: d.id, ...d.data() })))).catch(() => setUsers([]));
    getDocs(collection(db, 'admins')).then((s) => setAdmins(new Set(s.docs.map((d) => d.id)))).catch(() => {});
  }, []);
  if (!users) return <PageSkeleton />;
  return (
    <ul className="admin-menu">
      {users.length === 0 && <li className="empty">No customers yet.</li>}
      {users.map((u) => (
        <li key={u.id} className="card-box">
          <strong>{u.name || 'No name'}</strong> {admins.has(u.id) && <span className="pill delivered">Admin</span>}
          <p className="muted small">{u.email}{u.phone ? `, ${u.phone}` : ''}</p>
        </li>
      ))}
    </ul>
  );
}
