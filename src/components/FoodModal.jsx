import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { fmtDate, money } from '../services/format.js';
import { Stars, StarInput } from './Stars.jsx';
import { Tile } from './FoodCard.jsx';

export default function FoodModal({ item, onClose }) {
  const ref = useRef(null);
  const { user } = useAuth();
  const { add } = useCart();
  const { reviews, ratings } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const mine = user ? reviews.find((r) => r.id === `${user.uid}_${item.id}`) : null;
  const list = reviews.filter((r) => r.foodId === item.id);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => { if (d && d.open) d.close(); };
  }, []);

  useEffect(() => {
    if (mine) { setRating(mine.rating); setText(mine.text || ''); }
  }, [mine?.id, mine?.rating, mine?.text]); // eslint-disable-line react-hooks/exhaustive-deps

  async function save(e) {
    e.preventDefault();
    if (rating < 1) { toast('Choose a star rating first.', 'error'); return; }
    setBusy(true);
    try {
      const id = `${user.uid}_${item.id}`;
      if (mine) {
        await updateDoc(doc(db, 'reviews', id), { rating, text: text.trim(), updatedAt: serverTimestamp() });
      } else {
        await setDoc(doc(db, 'reviews', id), {
          userId: user.uid, userName: (user.displayName || 'Customer').slice(0, 60), foodId: item.id,
          rating, text: text.trim(), createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
      }
      toast('Thanks for your review!', 'ok');
      setEditing(false);
    } catch {
      toast('Could not save your review. Try again.', 'error');
    } finally { setBusy(false); }
  }

  async function remove() {
    if (!window.confirm('Delete your review?')) return;
    try { await deleteDoc(doc(db, 'reviews', `${user.uid}_${item.id}`)); setRating(0); setText(''); toast('Review deleted.', 'ok'); }
    catch { toast('Could not delete the review.', 'error'); }
  }

  const r = ratings.get(item.id);
  return (
    <dialog ref={ref} className="modal" aria-labelledby="fm-title" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="modal-inner">
        <button type="button" className="modal-x" onClick={() => ref.current.close()} aria-label="Close">×</button>
        <Tile item={item} />
        <h2 id="fm-title">{item.name}</h2>
        <p className="muted">{item.category}</p>
        {item.description && <p>{item.description}</p>}
        <div className="food-foot">
          <strong className="price">{money(item.price)}</strong>
          {item.available === false ? <span className="muted">Sold out</span> : (
            <button type="button" className="btn primary sm" onClick={() => { add(item.id); toast(`${item.name} added to cart`, 'ok'); }}>Add to cart</button>
          )}
        </div>
        <h3>Reviews</h3>
        <Stars value={r?.avg || 0} count={r?.count || 0} />
        {!user ? (
          <p><button type="button" className="linklike strong" onClick={() => { ref.current.close(); nav('/login', { state: { from: '/menu' } }); }}>Log in</button> to rate this dish.</p>
        ) : mine && !editing ? (
          <div className="note">
            <p><strong>Your review</strong></p>
            <Stars value={mine.rating} count={1} />
            {mine.text && <p>{mine.text}</p>}
            <div className="row">
              <button type="button" className="btn ghost sm" onClick={() => setEditing(true)}>Edit review</button>
              <button type="button" className="btn ghost sm danger" onClick={remove}>Delete review</button>
            </div>
          </div>
        ) : (
          <form onSubmit={save} className="stack">
            <StarInput value={rating} onChange={setRating} />
            <label className="field">Your review (optional)
              <textarea value={text} maxLength={500} rows={3} onChange={(e) => setText(e.target.value)} placeholder="How was it?" />
            </label>
            <div className="row">
              <button className="btn primary sm" disabled={busy}>{mine ? 'Save changes' : 'Post review'}</button>
              {mine && <button type="button" className="btn ghost sm" onClick={() => setEditing(false)}>Cancel</button>}
            </div>
          </form>
        )}
        <ul className="reviews">
          {list.filter((x) => x.id !== mine?.id).slice(0, 20).map((x) => (
            <li key={x.id}>
              <Stars value={x.rating} count={1} />
              <p>{x.text || <em className="muted">No written review.</em>}</p>
              <small className="muted">{x.userName || 'Customer'}, {fmtDate(x.createdAt)}</small>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
