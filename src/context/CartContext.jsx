import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useStore } from './StoreContext.jsx';
import { round2 } from '../services/format.js';
import { safeGet, safeSet } from '../services/hooks.js';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
const KEY = 'bukka.cart.v1';

function load() {
  try {
    const v = JSON.parse(safeGet(KEY));
    return Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'string' && Number.isInteger(x.qty) && x.qty > 0).slice(0, 60) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { menuMap, ready } = useStore();
  const [items, setItems] = useState(load);
  useEffect(() => safeSet(KEY, JSON.stringify(items)), [items]);

  const add = useCallback((id) => setItems((l) => {
    const f = l.find((x) => x.id === id);
    return f ? l.map((x) => (x.id === id ? { ...x, qty: Math.min(x.qty + 1, 20) } : x)) : [...l, { id, qty: 1 }];
  }), []);
  const setQty = useCallback((id, qty) => setItems((l) => (qty <= 0 ? l.filter((x) => x.id !== id) : l.map((x) => (x.id === id ? { ...x, qty: Math.min(qty, 20) } : x)))), []);
  const remove = useCallback((id) => setItems((l) => l.filter((x) => x.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);
  const qtyOf = useCallback((id) => items.find((x) => x.id === id)?.qty || 0, [items]);

  // Prices always come from the live menu, never from what was stored on the phone.
  const lines = useMemo(
    () => items.map((i) => {
      const item = menuMap.get(i.id) || null;
      return { id: i.id, qty: i.qty, item, ok: ready ? !!item && item.available !== false : true };
    }),
    [items, menuMap, ready]
  );
  const subtotal = useMemo(() => round2(lines.reduce((s, l) => (l.ok && l.item ? s + l.item.price * l.qty : s), 0)), [lines]);
  const count = items.reduce((s, i) => s + i.qty, 0);

  const value = useMemo(() => ({ lines, ready, subtotal, count, add, setQty, remove, clear, qtyOf }), [lines, ready, subtotal, count, add, setQty, remove, clear, qtyOf]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
