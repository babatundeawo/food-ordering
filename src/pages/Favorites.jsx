import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { useTitle } from '../services/hooks.js';
import FoodCard from '../components/FoodCard.jsx';
import FoodModal from '../components/FoodModal.jsx';

export default function Favorites() {
  useTitle('Favourites');
  const { profile } = useAuth();
  const { menuMap } = useStore();
  const [open, setOpen] = useState(null);
  const items = (profile?.favorites || []).map((id) => menuMap.get(id)).filter(Boolean);
  return (
    <div className="container section">
      <h1>Favourites</h1>
      {items.length === 0 ? (
        <div className="empty"><p><strong>No favourites yet.</strong></p><p className="muted">Tap the heart on any dish to save it here.</p><Link className="btn primary" to="/menu">Browse the menu</Link></div>
      ) : <div className="grid">{items.map((m) => <FoodCard key={m.id} item={m} onOpen={setOpen} />)}</div>}
      {open && <FoodModal item={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
