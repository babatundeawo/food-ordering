import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { money, tintFor } from '../services/format.js';
import { Stars } from './Stars.jsx';

export function Tile({ item }) {
  return item.imageUrl ? (
    <img className="tile" src={item.imageUrl} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" width="400" height="300" />
  ) : (
    <div className="tile emoji" style={{ background: tintFor(item.category) }} aria-hidden="true">
      <span>{item.emoji || '🍽️'}</span>
    </div>
  );
}

export default function FoodCard({ item, onOpen }) {
  const { add, qtyOf, setQty } = useCart();
  const { ratings } = useStore();
  const { user, profile, toggleFavorite } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const r = ratings.get(item.id);
  const qty = qtyOf(item.id);
  const sold = item.available === false;
  const fav = !!profile?.favorites?.includes(item.id);

  const heart = async () => {
    if (!user) { toast('Log in to save favourites.', 'info'); nav('/login', { state: { from: '/menu' } }); return; }
    try { await toggleFavorite(item.id); } catch { toast('Could not save that. Try again.', 'error'); }
  };

  return (
    <article className={`food${sold ? ' sold' : ''}`}>
      <div className="tile-wrap">
        <Tile item={item} />
        <button type="button" className={`heart${fav ? ' on' : ''}`} onClick={heart} aria-pressed={fav} aria-label={fav ? `Remove ${item.name} from favourites` : `Save ${item.name} to favourites`}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.8 5 6.2 5c2 0 3.5 1.1 4.3 2.4h3C14.3 6.1 15.8 5 17.8 5c3.4 0 5.3 3.4 3.8 6.8C19.5 16.4 12 21 12 21z" fill={fav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
        </button>
        {sold && <span className="badge sold-badge">Sold out</span>}
      </div>
      <div className="food-body">
        <h3><button type="button" className="linklike" onClick={() => onOpen(item)}>{item.name}</button></h3>
        {item.description && <p className="desc">{item.description}</p>}
        <Stars value={r?.avg || 0} count={r?.count || 0} />
        <div className="food-foot">
          <strong className="price">{money(item.price)}</strong>
          {sold ? (
            <span className="muted">Not available</span>
          ) : qty === 0 ? (
            <button type="button" className="btn primary sm" onClick={() => { add(item.id); toast(`${item.name} added to cart`, 'ok'); }}>Add to cart</button>
          ) : (
            <div className="stepper" role="group" aria-label={`Quantity of ${item.name}`}>
              <button type="button" onClick={() => setQty(item.id, qty - 1)} aria-label={`Remove one ${item.name}`}>−</button>
              <output aria-live="polite">{qty}</output>
              <button type="button" onClick={() => setQty(item.id, qty + 1)} aria-label={`Add one more ${item.name}`}>+</button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
