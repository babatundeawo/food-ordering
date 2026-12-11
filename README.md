# Bukka: Food Ordering Website

[![Deploy](https://github.com/babatundeawo/food-ordering/actions/workflows/deploy.yml/badge.svg)](https://github.com/babatundeawo/food-ordering/actions/workflows/deploy.yml)

A food ordering web app for a restaurant: customers browse the menu, add dishes to a cart, place an order, and follow it live from the kitchen to their door. The restaurant manages the menu, orders, coupons and settings from an admin dashboard. It works on any phone and can be installed like an app.

**Live site:** https://babatundeawo.github.io/food-ordering/ (available after the first successful deploy)

## What customers can do

- Create an account with email and password, or continue with Google; reset a forgotten password; edit their profile
- Browse the menu, search, filter by category and sort by price or rating
- Save favourite dishes
- Add dishes to a cart that is remembered on their phone
- Check out with a delivery address, phone number and instructions, and use a coupon code
- Pay on delivery, or by bank transfer when the restaurant has added its details
- Follow each order live: Order placed, Preparing food, Out for delivery, Delivered
- Cancel an order while it is still "Order placed"
- Rate and review dishes, and edit or delete their own reviews

## What the restaurant can do (admin dashboard)

- See new orders as they arrive and move them through each status
- Add, edit, delete and sell-out dishes (or load a sample menu to start)
- Create percentage or fixed-amount coupons
- Set tax, delivery fee, free-delivery threshold, minimum order, bank transfer details, an offer banner, and pause orders
- See the list of customers

## Built with

React 18, Vite, React Router, Firebase Authentication and Cloud Firestore (free Spark plan), hosted on GitHub Pages, deployed by GitHub Actions. Fonts (Bricolage Grotesque and Figtree) are self-hosted under the SIL Open Font License.

## Why Firebase instead of Node, Express and MongoDB?

This project is hosted on GitHub Pages, which only serves static files. Firebase provides sign-in and a database without a server of our own, so the whole app runs on free plans. Real card payments (Stripe, Razorpay) and order emails need a server to keep secret keys, so they are not included. See `docs/CUSTOMIZING.md` for what to add if you later move to a paid server.

## Folder guide

```
food-ordering/
├── src/
│   ├── components/   Header, food cards, review window, banners
│   ├── pages/        Home, Menu, Cart, Checkout, Orders, tracking, Admin...
│   ├── services/     Firebase setup, money and totals, install and offline helpers
│   ├── context/      Sign-in, menu data, cart, notifications
│   └── styles.css
├── public/           Web app manifest, service worker, offline and 404 pages
├── scripts/          Build helpers (icons, sitemap, build checks)
├── firebase/         Firestore security rules
├── docs/             Setup, deployment and customising guides
└── .github/          Deploy and security-scan workflows
```

## Set it up

1. Follow `docs/FIREBASE_SETUP.md` (create the Firebase project, add four secrets in GitHub).
2. Follow `docs/DEPLOYMENT.md` (turn on GitHub Pages and publish).

Run it on your computer: see `CONTRIBUTING.md`.

## Security

See `SECURITY.md`. In short: the Firebase web keys in the site are public by design, and your data is protected by the rules in `firebase/firestore.rules`.
