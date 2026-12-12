import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');
const BASE_URL = 'https://whitecrestdental.in';

if (!fs.existsSync(INDEX_HTML_PATH)) {
  console.error('Error: dist/index.html not found. Run ng build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf8');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractServices() {
  const src = fs.readFileSync(path.resolve('src/pages/services/services.data.ts'), 'utf8');
  const listMatch = src.match(/export const SERVICES_LIST[\s\S]*?\];/);
  if (!listMatch) return [];
  const entries = [];
  const blockRegex = /\{[\s\S]*?title:\s*'((?:\\'|[^'])*)'[\s\S]*?slug:\s*'([^']+)'[\s\S]*?description:\s*'((?:\\'|[^'])*)'[\s\S]*?\}/g;
  for (const m of listMatch[0].matchAll(blockRegex)) {
    entries.push({
      title: m[1].replace(/\\'/g, "'"),
      slug: m[2],
      description: m[3].replace(/\\'/g, "'")
    });
  }
  return entries;
}

function extractCareTips() {
  const src = fs.readFileSync(path.resolve('src/pages/care-tips/care-tips.data.ts'), 'utf8');
  const entries = [];
  const blockRegex = /slug:\s*'([^']+)'\s*,\s*title:\s*'((?:\\'|[^'])*)'\s*,\s*subtitle:\s*'((?:\\'|[^'])*)'/g;
  for (const m of src.matchAll(blockRegex)) {
    entries.push({
      slug: m[1],
      title: m[2].replace(/\\'/g, "'"),
      description: m[3].replace(/\\'/g, "'")
    });
  }
  return entries;
}

function renderRouteHtml({ routePath, title, description, bodyHtml }) {
  const canonical = `${BASE_URL}${routePath === '/' ? '/' : routePath}`;
  let html = baseHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${escapeHtml(description)}">`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${escapeHtml(canonical)}">`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${escapeHtml(title)}">`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${escapeHtml(description)}">`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*">/,
    `<meta name="twitter:title" content="${escapeHtml(title)}">`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*">/,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`
  );

  html = html.replace(
    /<app-root>[\s\S]*?<\/app-root>/,
    `<app-root>\n${bodyHtml}\n  </app-root>`
  );

  return html;
}

const services = extractServices();
const careTips = extractCareTips();

const routes = [
  {
    routePath: '/services',
    title: 'Dental Services & Treatments | White Crest Dental',
    description: 'Explore 24 comprehensive dental treatments at White Crest Dental including painless RCT, dental implants, veneers, Invisalign, crowns, and pediatric care.',
    bodyHtml: `    <main style="max-width:960px;margin:40px auto;padding:20px;font-family:Inter,sans-serif;color:#0f172a;">
      <h1>Dental Services &amp; Treatments — White Crest Dental</h1>
      <p>Comprehensive general, restorative, endodontic, and cosmetic dental treatments in Greater Noida West &amp; Noida.</p>
      <ul>
        ${services.map(s => `<li><a href="/services/${escapeHtml(s.slug)}"><strong>${escapeHtml(s.title)}</strong></a> — ${escapeHtml(s.description)}</li>`).join('\n        ')}
      </ul>
    </main>`
  },
  {
    routePath: '/doctors',
    title: 'Meet Our Dental Team | Dr. Kritima Tripathi | White Crest Dental',
    description: 'Meet Dr. Kritima Tripathi (MDS) and our specialist dental team at White Crest Dental in Greater Noida West. 11+ years experience, verified on Practo.',
    bodyHtml: `    <main style="max-width:960px;margin:40px auto;padding:20px;font-family:Inter,sans-serif;color:#0f172a;">
      <h1>Meet Our Dental Team — White Crest Dental</h1>
      <section>
        <h2>Dr. Kritima Tripathi — Founder &amp; Lead Dentist</h2>
        <p>With over 11 years of experience, Dr. Kritima Tripathi specializes in painless treatments, restorative smile design, root canals, and implant dentistry.</p>
        <p><a href="https://www.practo.com/greater-noida/clinic/white-crest-dental-greater-noida-west">Book Appointment on Practo</a></p>
      </section>
    </main>`
  },
  {
    routePath: '/contact',
    title: 'Book Appointment & Contact Us | White Crest Dental Greater Noida West',
    description: 'Book a dental consultation at White Crest Dental, Greater Noida West / Noida. Clinic hours, WhatsApp support, and instant Practo online booking.',
    bodyHtml: `    <main style="max-width:960px;margin:40px auto;padding:20px;font-family:Inter,sans-serif;color:#0f172a;">
      <h1>Contact &amp; Book Appointment — White Crest Dental</h1>
      <p>Address: 123 Complex Building, Expressway, Greater Noida West / Noida, UP 201306</p>
      <p>Book online via <a href="https://www.practo.com/greater-noida/clinic/white-crest-dental-greater-noida-west">Practo Clinic Profile</a> or join our <a href="https://www.whatsapp.com/channel/0029Vb8WOppEFeXp6f8bIa1h">WhatsApp Channel</a>.</p>
    </main>`
  },
  {
    routePath: '/care-tips',
    title: 'Dental Care Tips & Oral Hygiene Guides | White Crest Dental',
    description: 'Dentist-authored guides on daily oral hygiene, teeth cleaning intervals, sudden tooth sensitivity, veneers maintenance, and emergency warning signs.',
    bodyHtml: `    <main style="max-width:960px;margin:40px auto;padding:20px;font-family:Inter,sans-serif;color:#0f172a;">
      <h1>Dental Care Tips &amp; Oral Health Guides</h1>
      <ul>
        ${careTips.map(t => `<li><a href="/care-tips/${escapeHtml(t.slug)}"><strong>${escapeHtml(t.title)}</strong></a> — ${escapeHtml(t.description)}</li>`).join('\n        ')}
      </ul>
    </main>`
  },
  {
    routePath: '/faq',
    title: 'Frequently Asked Questions | White Crest Dental',
    description: 'Answers to common dental questions about painless root canals, dental implants, teeth whitening, clinic timings, and emergency care at White Crest Dental.',
    bodyHtml: `    <main style="max-width:960px;margin:40px auto;padding:20px;font-family:Inter,sans-serif;color:#0f172a;">
      <h1>Frequently Asked Questions — White Crest Dental</h1>
      <p>Find clear answers about painless dentistry, root canal therapy, dental implants, hygiene check-ups, and appointments.</p>
    </main>`
  },
  {
    routePath: '/gallery',
    title: 'Smile Transformations Gallery | White Crest Dental',
    description: 'View real before and after dental transformations including porcelain veneers, dental implants, Invisalign aligners, teeth whitening, and ceramic crowns.',
    bodyHtml: `    <main style="max-width:960px;margin:40px auto;padding:20px;font-family:Inter,sans-serif;color:#0f172a;">
      <h1>Smile Transformations Gallery — White Crest Dental</h1>
      <p>Before and after results for Porcelain Veneers, Ceramic Implant Crowns, Invisalign Clear Aligners, Zoom! Whitening, Dental Bonding, and Ceramic Crowns.</p>
    </main>`
  },
  ...services.map(s => ({
    routePath: `/services/${s.slug}`,
    title: `${s.title} | White Crest Dental Greater Noida West`,
    description: s.description,
    bodyHtml: `    <main style="max-width:960px;margin:40px auto;padding:20px;font-family:Inter,sans-serif;color:#0f172a;">
      <p><a href="/">Home</a> / <a href="/services">Services</a> / ${escapeHtml(s.title)}</p>
      <h1>${escapeHtml(s.title)}</h1>
      <p>${escapeHtml(s.description)}</p>
      <p><a href="/contact">Book a Consultation at White Crest Dental</a></p>
    </main>`
  })),
  ...careTips.map(t => ({
    routePath: `/care-tips/${t.slug}`,
    title: `${t.title} | White Crest Dental Care Tips`,
    description: t.description,
    bodyHtml: `    <main style="max-width:960px;margin:40px auto;padding:20px;font-family:Inter,sans-serif;color:#0f172a;">
      <p><a href="/">Home</a> / <a href="/care-tips">Care Tips</a> / ${escapeHtml(t.title)}</p>
      <h1>${escapeHtml(t.title)}</h1>
      <p>${escapeHtml(t.description)}</p>
      <p><a href="/contact">Schedule Your Dental Visit</a></p>
    </main>`
  }))
];

// Write both dist/<route>.html (200 OK without trailing slash on GitHub Pages)
// and dist/<route>/index.html (200 OK with trailing slash)
let count = 0;
for (const route of routes) {
  const html = renderRouteHtml(route);
  const cleanRel = route.routePath.replace(/^\/+/, '');
  if (!cleanRel) continue;

  const flatHtmlPath = path.join(DIST_DIR, `${cleanRel}.html`);
  fs.mkdirSync(path.dirname(flatHtmlPath), { recursive: true });
  fs.writeFileSync(flatHtmlPath, html, 'utf8');

  const dirIndexPath = path.join(DIST_DIR, cleanRel, 'index.html');
  fs.mkdirSync(path.dirname(dirIndexPath), { recursive: true });
  fs.writeFileSync(dirIndexPath, html, 'utf8');
  count++;
}

// SPA fallback for any unmatched route on GitHub Pages
fs.writeFileSync(path.join(DIST_DIR, '404.html'), baseHtml, 'utf8');

console.log(`Generated static SEO/AI HTML for ${count} routes (+ 404.html fallback).`);
