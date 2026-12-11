import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { categoriesOf } from '../services/format.js';
import { useTitle } from '../services/hooks.js';
import FoodCard from '../components/FoodCard.jsx';
import FoodModal from '../components/FoodModal.jsx';
import { CardSkeletons } from '../components/Skeleton.jsx';

export default function Menu() {
  useTitle('Menu');
  const { menu, ratings, loadError } = useStore();
  const [params, setParams] = useSearchParams();
  const [sort, setSort] = useState('popular');
  const [open, setOpen] = useState(null);
  const q = params.get('q') || '';
  const cat = params.get('cat') || '';
  const cats = useMemo(() => categoriesOf(menu || []), [menu]);

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = (menu || []).filter((m) => (!cat || m.category === cat) && (!term || `${m.name} ${m.description || ''} ${m.category}`.toLowerCase().includes(term)));
    const rate = (m) => ratings.get(m.id)?.avg || 0;
    const sorters = {
      popular: (a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || rate(b) - rate(a) || a.name.localeCompare(b.name),
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      rating: (a, b) => rate(b) - rate(a),
      name: (a, b) => a.name.localeCompare(b.name),
    };
    list = [...list].sort(sorters[sort]);
    return [...list.filter((m) => m.available !== false), ...list.filter((m) => m.available === false)];
  }, [menu, ratings, q, cat, sort]);

  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true }); };

  return (
    <div className="container section">
      <h1>Menu</h1>
      <div className="tools">
        <label className="field grow">Search
          <input type="search" value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search dishes" autoComplete="off" />
        </label>
        <label className="field">Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="popular">Popular</option>
            <option value="rating">Highest rated</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      {cats.length > 0 && (
        <div className="chips" role="group" aria-label="Filter by category">
          <button type="button" className={`chip${!cat ? ' on' : ''}`} aria-pressed={!cat} onClick={() => set('cat', '')}>All</button>
          {cats.map((c) => (
            <button type="button" key={c.name} className={`chip${cat === c.name ? ' on' : ''}`} aria-pressed={cat === c.name} onClick={() => set('cat', c.name)}>
              <span aria-hidden="true">{c.emoji}</span> {c.name} <small>{c.count}</small>
            </button>
          ))}
        </div>
      )}
      {loadError && <p className="banner warn" role="alert">{loadError}</p>}
      <p className="muted small" aria-live="polite">{menu === null ? 'Loading menu…' : `${items.length} ${items.length === 1 ? 'dish' : 'dishes'}`}</p>
      {menu === null ? <CardSkeletons /> : items.length === 0 ? (
        <div className="empty">
          <p><strong>{(menu || []).length === 0 ? 'The menu is empty for now.' : 'Nothing matches your search.'}</strong></p>
          {(q || cat) && <button type="button" className="btn ghost" onClick={() => setParams({}, { replace: true })}>Clear search and filters</button>}
        </div>
      ) : (
        <div className="grid">{items.map((m) => <FoodCard key={m.id} item={m} onOpen={setOpen} />)}</div>
      )}
      {open && <FoodModal item={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
