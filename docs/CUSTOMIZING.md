# Customising Bukka

| What | Where |
| --- | --- |
| Restaurant name, delivery fee, tax, offer banner, phone | Admin dashboard, Store settings tab (no code needed) |
| Dishes, prices, photos, sold-out | Admin dashboard, Menu tab |
| Coupons | Admin dashboard, Coupons tab |
| Colours | `src/styles.css`, the `:root` block at the top |
| Fonts | `src/main.jsx` and `--display` / `--body` in `src/styles.css` |
| App icon | `scripts/prebuild.mjs` (the `icon` drawing) and `public/favicon.svg` |
| Currency | `src/services/format.js` (the `Intl.NumberFormat` line) |

## What is deliberately not included

- **Card payments (Stripe, Razorpay, Paystack):** they need a server to hold secret keys. A browser-only site cannot do this safely.
- **Order confirmation emails and push notifications:** these also need a server (for example Firebase Cloud Functions on a paid plan).
- **Live rider map, table reservation, loyalty points, AI suggestions, live chat:** not built yet.

## Honest limits of the free setup

- Prices and totals are calculated in the customer's browser and checked by the restaurant when the order arrives. The security rules stop bad data shapes and other people's orders, but they cannot recalculate a total. Always glance at the order total before you start cooking.
- Ratings are averaged in the browser from the latest 500 reviews.
- Coupon codes are checked in the browser, so a technical person could try codes freely. Do not rely on coupons for large discounts.
