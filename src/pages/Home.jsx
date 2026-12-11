import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { STATUSES, categoriesOf } from '../services/format.js';
import { useTitle } from '../services/hooks.js';
import FoodCard from '../components/FoodCard.jsx';
import FoodModal from '../components/FoodModal.jsx';
import { CardSkeletons } from '../components/Skeleton.jsx';

export default function Home() {
  useTitle('');
  const { menu, settings, ratings, loadError } = useStore();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const cats = useMemo(() => categoriesOf(menu || []), [menu]);
  const popular = useMemo(
    () => (menu || [])
      .filter((m) => m.available !== false)
      .map((m) => ({ m, s: (m.popular ? 10 : 0) + (m.featured ? 5 : 0) + (ratings.get(m.id)?.avg || 0) }))
      .sort((a, b) => b.s - a.s).slice(0, 6).map((x) => x.m),
    [menu, ratings]
  );
  const search = (e) => { e.preventDefault(); nav(q.trim() ? `/menu?q=${encodeURIComponent(q.trim())}` : '/menu'); };

  return (
    <>
      {!settings.acceptingOrders && <div className="banner warn" role="status">We are not taking new orders right now. You can still look at the menu.</div>}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>What are you eating today?</h1>
            <p className="lead">Pick your food, pay on delivery, and watch your order move from the kitchen to your door.</p>
            <form className="search" role="search" onSubmit={search}>
              <label className="sr" htmlFor="home-search">Search for a dish</label>
              <input id="home-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jollof, suya, soup…" autoComplete="off" />
              <button className="btn primary">Search</button>
            </form>
            {cats.length > 0 && (
              <div className="chips" role="list" aria-label="Food categories">
                {cats.map((c) => (
                  <Link role="listitem" key={c.name} className="chip" to={`/menu?cat=${encodeURIComponent(c.name)}`}><span aria-hidden="true">{c.emoji}</span> {c.name}</Link>
                ))}
              </div>
            )}
          </div>
          <aside className="slip" aria-label="Example of live order tracking">
            <p className="slip-title">Sample order slip</p>
            <ul>
              {STATUSES.map((s, i) => (
                <li key={s.key} className={`step s${i}${i === 0 ? ' first' : ''}`} style={{ '--i': i }}>
                  <span aria-hidden="true">{s.icon}</span> {s.label}
                </li>
              ))}
            </ul>
            <p className="slip-note">Every order you place updates here like this, live.</p>
          </aside>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Popular right now</h2>
          <Link to="/menu" className="textlink">See the full menu</Link>
        </div>
        {loadError && <p className="banner warn" role="alert">{loadError}</p>}
        {menu === null ? <CardSkeletons /> : popular.length === 0 ? (
          <div className="empty">
            <p><strong>The menu is being set up.</strong></p>
            <p className="muted">Please check back soon. If you run this restaurant, log in as admin and load the sample menu.</p>
          </div>
        ) : (
          <div className="grid">{popular.map((m) => <FoodCard key={m.id} item={m} onOpen={setOpen} />)}</div>
        )}
      </section>

      {settings.offerText && (
        <section className="container"><div className="offer"><p>{settings.offerText}</p></div></section>
      )}

      <section className="container section">
        <h2>How ordering works</h2>
        <ol className="how">
          <li><strong>Choose</strong><span>Browse the menu and add what you like.</span></li>
          <li><strong>Check out</strong><span>Enter your address and phone number.</span></li>
          <li><strong>Track</strong><span>Follow the kitchen and the rider live.</span></li>
          <li><strong>Enjoy</strong><span>Pay when your food arrives, then rate it.</span></li>
        </ol>
      </section>
      {open && <FoodModal item={open} onClose={() => setOpen(null)} />}
    </>
  );
}
