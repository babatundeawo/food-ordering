const nf = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const money = (n) => nf.format(Number(n) || 0);
export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`.padEnd(24, '0');

export const DEFAULT_SETTINGS = {
  storeName: 'Bukka',
  taxRate: 0.075,
  deliveryFee: 500,
  freeDeliveryOver: 0,
  minOrder: 0,
  acceptingOrders: true,
  offerText: '',
  transferDetails: '',
  contactPhone: '',
};

export const STATUSES = [
  { key: 'placed', label: 'Order placed', icon: '📝' },
  { key: 'preparing', label: 'Preparing food', icon: '👨‍🍳' },
  { key: 'out_for_delivery', label: 'Out for delivery', icon: '🚴' },
  { key: 'delivered', label: 'Delivered', icon: '✅' },
];
export const statusLabel = (key) => (key === 'cancelled' ? 'Cancelled' : STATUSES.find((s) => s.key === key)?.label || key);

export function couponDiscount(coupon, subtotal) {
  if (!coupon || !coupon.active) return 0;
  if (subtotal < (coupon.minOrder || 0)) return 0;
  const raw = coupon.type === 'percent' ? (subtotal * Math.min(coupon.value, 100)) / 100 : coupon.value;
  return round2(Math.min(raw, subtotal));
}

export function calcTotals(subtotal, settings, coupon) {
  const discount = couponDiscount(coupon, subtotal);
  const taxable = Math.max(subtotal - discount, 0);
  const tax = round2(taxable * (settings.taxRate || 0));
  const free = settings.freeDeliveryOver > 0 && subtotal >= settings.freeDeliveryOver;
  const deliveryFee = subtotal === 0 ? 0 : free ? 0 : round2(settings.deliveryFee || 0);
  return { subtotal: round2(subtotal), discount, tax, deliveryFee, total: round2(taxable + tax + deliveryFee) };
}

export function categoriesOf(menu) {
  const map = new Map();
  for (const m of menu) {
    const c = map.get(m.category) || { name: m.category, emoji: m.emoji || '🍽️', count: 0 };
    c.count += 1;
    map.set(m.category, c);
  }
  return [...map.values()];
}

export const toMillis = (ts) => (ts && ts.toMillis ? ts.toMillis() : Date.now());
export const fmtDate = (ts) => new Date(toMillis(ts)).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' });

const TINTS = ['#FDE7B8', '#DCEFD5', '#F8D6D1', '#D9E7F5', '#EBDDF0', '#FFF0A8'];
export const tintFor = (text = '') => TINTS[[...text].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
