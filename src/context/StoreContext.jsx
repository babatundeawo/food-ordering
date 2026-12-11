import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { collection, doc, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../services/firebase.js';
import { DEFAULT_SETTINGS } from '../services/format.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [menu, setMenu] = useState(null); // null = still loading
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [reviews, setReviews] = useState([]);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const fail = () => { setLoadError('We could not load the menu. Check your connection and refresh.'); setMenu((m) => m || []); };
    const u1 = onSnapshot(collection(db, 'menu'), (s) => { setLoadError(''); setMenu(s.docs.map((d) => ({ id: d.id, ...d.data() }))); }, fail);
    const u2 = onSnapshot(doc(db, 'settings', 'store'), (s) => setSettings({ ...DEFAULT_SETTINGS, ...(s.data() || {}) }), () => {});
    const u3 = onSnapshot(
      query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(500)),
      (s) => setReviews(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );
    return () => { u1(); u2(); u3(); };
  }, []);

  const menuMap = useMemo(() => new Map((menu || []).map((m) => [m.id, m])), [menu]);
  const ratings = useMemo(() => {
    const acc = new Map();
    for (const r of reviews) {
      const a = acc.get(r.foodId) || { sum: 0, count: 0 };
      a.sum += r.rating; a.count += 1; acc.set(r.foodId, a);
    }
    return new Map([...acc].map(([k, v]) => [k, { avg: v.sum / v.count, count: v.count }]));
  }, [reviews]);

  const value = useMemo(
    () => ({ menu, menuMap, ready: menu !== null, settings, reviews, ratings, loadError }),
    [menu, menuMap, settings, reviews, ratings, loadError]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
