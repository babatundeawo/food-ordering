// Generates icons, the social image, sitemap.xml and robots.txt before every build.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const site = (process.env.SITE_URL || 'http://localhost:5173/').replace(/\/?$/, '/');

const icon = ({ radius, scale }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${radius}" fill="#1F7A4D"/><g transform="translate(256 262) scale(${scale}) translate(-256 -256)"><circle cx="256" cy="292" r="150" fill="#F5F7F1"/><circle cx="256" cy="292" r="104" fill="none" stroke="#1F7A4D" stroke-width="14"/><circle cx="256" cy="292" r="46" fill="#C4271F"/><path d="M200 130c-20 24 20 36 0 62M256 112c-20 24 20 36 0 62M312 130c-20 24 20 36 0 62" fill="none" stroke="#FFC857" stroke-width="14" stroke-linecap="round"/></g></svg>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#F5F7F1"/><rect width="1200" height="18" fill="#1F7A4D"/><circle cx="930" cy="315" r="210" fill="#E3EEDF"/><circle cx="930" cy="315" r="150" fill="#FFFFFF"/><circle cx="930" cy="315" r="100" fill="none" stroke="#1F7A4D" stroke-width="14"/><circle cx="930" cy="315" r="44" fill="#C4271F"/><text x="80" y="290" font-family="Arial, sans-serif" font-size="120" font-weight="700" fill="#10231C">Bukka</text><text x="84" y="370" font-family="Arial, sans-serif" font-size="40" fill="#4F6358">Order food online. Track it live.</text></svg>`;

await mkdir('public/icons', { recursive: true });
const png = (svg, size, file) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(`public/icons/${file}`);

await Promise.all([
  png(icon({ radius: 112, scale: 1 }), 192, 'icon-192.png'),
  png(icon({ radius: 112, scale: 1 }), 512, 'icon-512.png'),
  png(icon({ radius: 0, scale: 0.72 }), 512, 'icon-maskable-512.png'),
  png(icon({ radius: 0, scale: 1 }), 180, 'apple-touch-icon.png'),
  png(icon({ radius: 64, scale: 1 }), 32, 'favicon-32.png'),
  sharp(Buffer.from(og)).png().toFile('public/og-image.png'),
]);

await writeFile('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}</loc></url>\n</urlset>\n`);
await writeFile('public/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
console.log('Prebuild: icons, social image, sitemap and robots.txt generated.');
