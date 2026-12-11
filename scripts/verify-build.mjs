// Fails the build with a readable message if something the site needs is missing.
import { readFile, access } from 'node:fs/promises';

const problems = [];
const exists = async (p) => access(p).then(() => true, () => false);

for (const f of ['index.html', 'sw.js', 'offline.html', '404.html', 'manifest.webmanifest', 'favicon.svg']) {
  if (!(await exists(`dist/${f}`))) problems.push(`dist/${f} is missing`);
}
try {
  const manifest = JSON.parse(await readFile('dist/manifest.webmanifest', 'utf8'));
  for (const i of manifest.icons || []) {
    if (!(await exists(`dist/${i.src.replace('./', '')}`))) problems.push(`Manifest icon not found: ${i.src}`);
  }
} catch {
  problems.push('manifest.webmanifest is missing or is not valid JSON');
}
try {
  const html = await readFile('dist/index.html', 'utf8');
  if (html.includes('__SITE_URL__')) problems.push('index.html still contains __SITE_URL__');
  const sw = await readFile('dist/sw.js', 'utf8');
  if (sw.includes('__BUILD_ID__')) problems.push('sw.js still contains __BUILD_ID__');
} catch {
  /* already reported above */
}

if (problems.length) {
  console.error('\nBUILD CHECK FAILED:\n - ' + problems.join('\n - ') + '\n');
  process.exit(1);
}
console.log('Build check passed: manifest, icons, service worker and pages are in place.');
