#!/usr/bin/env node
/* IMI CENTER - SEO builder
   What it does (run by GitHub Actions every few hours, or by hand: `node tools/build-seo.mjs`):
     1. Reads all Published services from Firestore (public read, same as the website).
     2. Writes one real page per service:  services/<service-id>/index.html
        (unique title, description, H1, canonical, structured data - visible to Google without running JavaScript).
     3. Writes sitemap.xml and robots.txt.
     4. Stamps canonical / Open Graph / business structured data into the hand-written pages
        (between the <!--seo:start--> and <!--seo:end--> markers).
   The pages are drawn by the SAME service.js the browser uses, so design never drifts.
   Options:  --fixture=file.json  (use saved data instead of Firestore)   --out=dir   --site-url=https://...  */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith('--')).map(a => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || true]; }));
const OUT = path.resolve(args.out || SRC);
const R = require(path.join(SRC, 'rich-text.js'));
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const CFG = JSON.parse(read('seo.config.json'));

function windowVars(file) { const win = {}; vm.runInNewContext(read(file), { window: win }); return win; }
const SITE = windowVars('site-config.js').IMI_SITE || {};
const FB = windowVars('firebase-config.js').IMI_FIREBASE || {};

/* ---------- site URL: --site-url > SITE_URL env > CNAME file > GitHub repo name ---------- */
function siteUrl() {
  let u = args['site-url'] || process.env.SITE_URL || '';
  if (!u && fs.existsSync(path.join(SRC, 'CNAME'))) u = 'https://' + fs.readFileSync(path.join(SRC, 'CNAME'), 'utf8').trim();
  if (!u && process.env.GITHUB_REPOSITORY) {
    const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/');
    u = repo.toLowerCase() === `${owner}.github.io`.toLowerCase() ? `https://${owner}.github.io` : `https://${owner}.github.io/${repo}`;
  }
  return u.replace(/\/+$/, '');
}
const BASE = siteUrl();
if (!BASE) { console.error('Site URL unknown. Run with --site-url=https://your-site or set the SITE_URL repository variable.'); process.exit(1); }

/* ---------- Firestore (REST) ---------- */
function dv(v) {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(dv);
  if ('mapValue' in v) return dm(v.mapValue.fields || {});
  return null;
}
const dm = f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, dv(v)]));
function decodeRows(rows) {
  return rows.filter(r => r && (r.document || r.name || r.id)).map(r => {
    if (r.document) return { id: r.document.name.split('/').pop(), ...dm(r.document.fields || {}) };
    return r;
  });
}
async function fetchServices() {
  if (args.fixture) return decodeRows(JSON.parse(fs.readFileSync(path.resolve(args.fixture), 'utf8')));
  const pid = FB.projectId;
  if (!pid) throw new Error('projectId not found in firebase-config.js');
  const res = await fetch(`https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents:runQuery`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'services' }], where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'Published' } } } } })
  });
  if (!res.ok) throw new Error(`Firestore returned ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return decodeRows(await res.json());
}

/* ---------- helpers ---------- */
const esc = R.esc;
const abs = rel => `${BASE}/${String(rel).replace(/^\/+/, '')}`;
const phone = SITE.phone ? '+' + SITE.phone : '';
const MARK = '<meta name="generator" content="imi-seo-build">';
const business = () => ({
  '@type': 'ProfessionalService', '@id': abs('#business'), name: CFG.brandLong, url: abs(''),
  ...(phone ? { telephone: phone } : {}),
  address: { '@type': 'PostalAddress', streetAddress: CFG.streetAddress, addressLocality: CFG.locality, addressRegion: CFG.region, addressCountry: CFG.country },
  areaServed: { '@type': 'City', name: CFG.locality },
  image: abs(CFG.ogImage)
});
const ldScript = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const isoDay = v => String(v || '').slice(0, 10).match(/^\d{4}-\d{2}-\d{2}$/) ? String(v).slice(0, 10) : '';

function headTags({ url, title, desc, image, type = 'website', extra = '' }) {
  return [
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="${type}">`, `<meta property="og:site_name" content="${esc(CFG.brand)}">`,
    `<meta property="og:locale" content="hi_IN">`, `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`, `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(image || abs(CFG.ogImage))}">`,
    `<meta name="twitter:card" content="summary_large_image">`, extra
  ].filter(Boolean).join('\n');
}

/* ---------- hand-written pages: fill the marker block ---------- */
function stampRoot(rel, extraHtml = '') {
  const file = path.join(SRC, rel);
  if (!fs.existsSync(file)) return false;
  let s = fs.readFileSync(file, 'utf8');
  if (!s.includes('<!--seo:start-->')) return false;
  const title = (s.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || CFG.brand;
  const desc = (s.match(/<meta\s+name="description"\s+content="([^"]*)"/) || [])[1] || '';
  const url = rel === 'index.html' ? abs('') : abs(rel);
  const block = `<!--seo:start-->\n${headTags({ url, title: title.replace(/&amp;/g, '&'), desc: desc.replace(/&amp;/g, '&') })}\n${extraHtml}\n<!--seo:end-->`;
  s = s.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, () => block);
  const dest = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, s);
  return true;
}

/* ---------- one service page ---------- */
const TEMPLATE = read('service.html');
const SCRIPTS = ['site-config.js', 'rich-text.js', 'service.js'].map(read);
const fixRel = (v, prefix) => (!v || /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(v)) ? v : prefix + v;

function buildServicePage(svc, all) {
  const url = abs(`services/${svc.id}/`);
  const dom = new JSDOM(TEMPLATE, { url, runScripts: 'outside-only' });
  const w = dom.window, d = w.document;
  w.localStorage.setItem('sevaSetuServices', JSON.stringify([svc]));
  w.IMI_SERVICE_ID = svc.id;
  SCRIPTS.forEach(code => w.eval(code));            // same code the browser runs -> identical markup
  if (d.querySelector('#page').hidden) throw new Error('page did not render');

  const title = R.seoTitle(svc, 'hi'), desc = R.seoDesc(svc, 'hi');
  d.documentElement.lang = 'hi';
  d.title = title;
  d.querySelectorAll('meta[name="robots"]').forEach(e => e.remove());
  d.querySelector('meta[name="description"]')?.setAttribute('content', desc);

  const img = /^https?:\/\//.test(svc.image || '') ? svc.image : abs(CFG.ogImage);
  const when = isoDay(svc.lastVerified) || isoDay(svc.updatedAt);
  const crumbs = [{ '@type': 'ListItem', position: 1, name: CFG.brand, item: abs('') }, { '@type': 'ListItem', position: 2, name: 'सेवाएँ', item: abs('#services') }, { '@type': 'ListItem', position: 3, name: svc.hi || svc.name, item: url }];
  const faq = R.parseFaq(svc.faqHi || svc.faq);
  const price = Number(svc.offerPrice && svc.offerPrice < svc.price ? svc.offerPrice : svc.price) || 0;
  const graph = [
    business(),
    { '@type': 'WebPage', '@id': url, url, name: title, description: desc, inLanguage: 'hi', ...(when ? { dateModified: when } : {}), isPartOf: { '@id': abs('') } },
    {
      '@type': 'Service', name: svc.hi || svc.name, alternateName: svc.name, description: desc, url, serviceType: svc.name,
      provider: { '@id': abs('#business') },
      areaServed: !svc.state || svc.state === 'All India' ? { '@type': 'Country', name: 'India' } : { '@type': 'State', name: svc.state },
      ...(price > 0 ? { offers: { '@type': 'Offer', price, priceCurrency: 'INR', description: 'IMI Center service fee. Government fee is separate.' } } : {})
    },
    { '@type': 'BreadcrumbList', itemListElement: crumbs },
    ...(faq.length ? [{ '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] : [])
  ];
  const head = d.head;
  const boot = d.createElement('script');
  boot.textContent = `window.IMI_SERVICE_ID=${JSON.stringify(svc.id).replace(/</g, '\\u003c')};window.IMI_ROOT="../../";window.IMI_SSR=1;`;
  head.insertBefore(boot, head.firstChild);
  head.insertAdjacentHTML('beforeend', `\n${MARK}\n${headTags({ url, title, desc, image: img, extra: '' })}\n${ldScript({ '@context': 'https://schema.org', '@graph': graph })}\n`);

  d.querySelectorAll('[href],[src]').forEach(el => {
    if (el.closest('script[type="application/ld+json"]')) return;
    if (el.hasAttribute('href')) el.setAttribute('href', fixRel(el.getAttribute('href'), '../../'));
    if (el.hasAttribute('src')) el.setAttribute('src', fixRel(el.getAttribute('src'), '../../'));
  });

  // related services (same category), built after the path fix so these stay relative to /services/<id>/
  const rel = all.filter(x => x.id !== svc.id && x.category === svc.category && !CFG.special[x.name]).sort((a, b) => (b.views || 0) - (a.views || 0) || String(a.name).localeCompare(b.name)).slice(0, 4);
  if (rel.length) {
    d.querySelector('#related').innerHTML = rel.map(x => `<a href="../${esc(x.id)}/">${esc(x.hi || x.name)}</a>`).join('');
    d.querySelector('#relatedSec').hidden = false;
  }
  return '<!doctype html>\n' + d.documentElement.outerHTML + '\n';
}

/* ---------- main ---------- */
const all0 = await fetchServices();
const ID_OK = /^[a-z0-9][a-z0-9-]{0,100}$/i;
const services = all0.filter(s => s.name && s.status !== 'Draft' && ID_OK.test(String(s.id || '')) && !CFG.special[s.name]);
console.log(`Published services from Firestore: ${all0.length} (pages to build: ${services.length})`);

const svcDir = path.join(OUT, 'services');
const existing = fs.existsSync(svcDir) ? fs.readdirSync(svcDir).filter(n => fs.existsSync(path.join(svcDir, n, 'index.html')) && fs.readFileSync(path.join(svcDir, n, 'index.html'), 'utf8').includes('imi-seo-build')) : [];

if (!all0.length && existing.length) {
  console.warn('Firestore returned 0 services but pages already exist - keeping them (check Firestore rules / network).');
  process.exit(0);
}

const built = [];
for (const s of services) {
  try {
    const html = buildServicePage(s, services);
    fs.mkdirSync(path.join(svcDir, s.id), { recursive: true });
    fs.writeFileSync(path.join(svcDir, s.id, 'index.html'), html);
    built.push(s);
  } catch (e) { console.warn(`  skipped ${s.id}: ${e.message}`); }
}
// remove pages of services that are no longer published (only folders this tool made)
for (const name of existing) if (!built.some(s => s.id === name)) { fs.rmSync(path.join(svcDir, name), { recursive: true, force: true }); console.log(`  removed old page: ${name}`); }

/* hand-written pages */
const homeLd = ldScript({ '@context': 'https://schema.org', '@graph': [business(), { '@type': 'WebSite', '@id': abs('#website'), url: abs(''), name: CFG.brand, inLanguage: 'hi', publisher: { '@id': abs('#business') } }] });
const stamped = [stampRoot('index.html', homeLd), ...['privacy.html', 'terms.html', 'refund.html', 'passport.html', 'service-details.html'].map(f => stampRoot(f))].filter(Boolean).length;

/* sitemap + robots */
const urls = [{ loc: abs('') }, ...CFG.staticPages.filter(f => fs.existsSync(path.join(SRC, f))).map(f => ({ loc: abs(f) })), ...built.map(s => ({ loc: abs(`services/${s.id}/`), lastmod: isoDay(s.lastVerified) || isoDay(s.updatedAt) }))];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('sitemap.xml')}\n`);

console.log(`Done. service pages: ${built.length}, hand-written pages stamped: ${stamped}, sitemap urls: ${urls.length}, site url: ${BASE}`);
