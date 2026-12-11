import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFile, writeFile } from 'node:fs/promises';

const siteUrl = (process.env.SITE_URL || 'http://localhost:5173/').replace(/\/?$/, '/');

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'site-url',
      transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
    },
    {
      name: 'sw-build-id',
      apply: 'build',
      async closeBundle() {
        try {
          const file = 'dist/sw.js';
          const text = await readFile(file, 'utf8');
          await writeFile(file, text.replaceAll('__BUILD_ID__', Date.now().toString(36)));
        } catch {
          /* sw.js missing: verify-build reports it */
        }
      },
    },
  ],
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: (id) => (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase') ? 'firebase' : id.includes('node_modules/react') ? 'react' : undefined),
      },
    },
  },
});
