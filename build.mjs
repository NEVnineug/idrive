// Static site build: node build.mjs  →  dist/
import { mkdir, writeFile, readFile, cp, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { cities } from './src/data/cities.mjs';
import { SITE_URL } from './src/data/site.mjs';
import { renderHome } from './src/templates/home.mjs';
import { renderCity } from './src/templates/city.mjs';

const root = path.dirname(new URL(import.meta.url).pathname);

// Preview build for a sub-path host (e.g. GitHub Pages: BASE_PATH=/idrive/).
// Prefixes root-relative URLs, adds noindex, disables analytics and real form submits.
const BASE = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const PREVIEW = BASE !== '/' || process.env.PREVIEW === '1';
const rebase = (str) => (BASE === '/' ? str : str
  .replace(/(href|src|action)="\/(?!\/)/g, `$1="${BASE}`)
  .replace(/&quot;action&quot;:&quot;\/(?!\/)/g, `&quot;action&quot;:&quot;${BASE}`)
  .replace(/url\(\/(?!\/)/g, `url(${BASE}`));
const previewHead = '<meta name="robots" content="noindex, nofollow">\n<script>window.IDRIVE_PREVIEW=true</script>\n';
const dist = path.join(root, 'dist');
const src = path.join(root, 'src');

// Alphabetical order of branches (uk locale).
const ordered = [...cities].sort((a, b) => a.name.localeCompare(b.name, 'uk'));

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, 'assets/css'), { recursive: true });
await mkdir(path.join(dist, 'assets/js'), { recursive: true });

const css = await readFile(path.join(src, 'styles/main.css'), 'utf8');
const js = await readFile(path.join(src, 'scripts/main.js'), 'utf8');
const version = createHash('md5').update(css + js).digest('hex').slice(0, 8);

// Light minification (comments + whitespace); keeps the source readable in src/.
const minCss = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\n+/g, '\n').trim();
await writeFile(path.join(dist, 'assets/css/main.css'), rebase(minCss));
await writeFile(path.join(dist, 'assets/js/main.js'), js);
await cp(path.join(src, 'assets'), path.join(dist, 'assets'), { recursive: true });

const write = async (rel, html) => {
  const file = path.join(dist, rel);
  await mkdir(path.dirname(file), { recursive: true });
  let out = rebase(html.replaceAll('__V__', version));
  if (PREVIEW) out = out.replace('<meta charset="utf-8">', (m) => m + '\n' + previewHead);
  await writeFile(file, out);
};

await write('index.html', renderHome({ cities: ordered }));
for (const c of ordered) await write(`${c.slug}/index.html`, renderCity(c, { cities: ordered }));

const today = new Date().toISOString().slice(0, 10);
await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>
${ordered.map((c) => `  <url><loc>${SITE_URL}/${c.slug}/</loc><lastmod>${today}</lastmod><priority>0.9</priority></url>`).join('\n')}
</urlset>
`);
await writeFile(path.join(dist, 'robots.txt'), PREVIEW
  ? 'User-agent: *\nDisallow: /\n'
  : `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
if (PREVIEW) await writeFile(path.join(dist, '.nojekyll'), '');

console.log(`Built ${ordered.length + 1} pages → dist/ (assets v${version})${PREVIEW ? ` [preview, base ${BASE}]` : ''}`);
