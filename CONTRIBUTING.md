# Working on the site on your computer

You need Node.js 22 or newer from https://nodejs.org.

```
npm install
cp .env.example .env.local
```

Open `.env.local` and paste your four Firebase values after the `=` signs. Then:

```
npm run dev
```

Open the address it prints. To test the production build: `npm run build` then `npm run preview`.
