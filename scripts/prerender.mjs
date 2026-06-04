/**
 * Build-time prerendering for crawlability (SEO + AI crawlers).
 *
 * WHY: the app is a client-side SPA (Vite + React). The raw HTML that
 * search engines / AI crawlers (many of which do NOT run JavaScript)
 * receive is just `<div id="root"></div>` with meta tags. This script
 * runs AFTER `vite build` and rewrites the built `dist/index.html` into
 * one static HTML file PER public route, with the real listing content,
 * page-specific <title>/meta/OpenGraph, canonical URL and schema.org
 * JSON-LD baked directly into the page source.
 *
 * Real visitors are unaffected: React still mounts on #root and takes
 * over the page (client render replaces the prerendered block). Crawlers
 * get fully readable HTML. Dashboard/auth routes are intentionally NOT
 * prerendered (they shouldn't be indexed).
 *
 * It NEVER fails the build — if the API is unreachable it logs a warning,
 * still writes the static landing pages, and exits 0.
 *
 * Config via env (all optional):
 *   PRERENDER_API_BASE     backend base URL   (default: https://api.offmarketsdeals.com)
 *   PRERENDER_SITE_ORIGIN  public site origin (default: https://dealsoffmarket.com)
 *   PRERENDER_MAX_PAGES    safety cap on list pagination (default: 50)
 *   PRERENDER_DISABLE      set to "1" to skip prerendering entirely
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import https from 'node:https';
import http from 'node:http';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const API_BASE = (process.env.PRERENDER_API_BASE || 'https://api.offmarketsdeals.com').replace(/\/+$/, '');
const SITE_ORIGIN = (process.env.PRERENDER_SITE_ORIGIN || 'https://dealsoffmarket.com').replace(/\/+$/, '');
const MAX_PAGES = Number(process.env.PRERENDER_MAX_PAGES || 50);
const PAGE_LIMIT = 1000;

// ------------------------------------------------------------------ utils
const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Collapse whitespace for use inside meta description attributes.
const oneLine = (s, max = 300) => {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
};

const money = (n) => {
  const num = Number(n);
  return num > 0 ? `$${Math.round(num).toLocaleString('en-US')}` : null;
};

// Minimal JSON GET with no external deps — works on any Node version that
// ships `node:https` (i.e. all of them), no reliance on global fetch.
function getJSON(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https:') ? https : http;
    const req = lib.get(url, { timeout: 20000, headers: { Accept: 'application/json' } }, (res) => {
      // Follow one level of redirect if present.
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return resolve(getJSON(new URL(res.headers.location, url).toString()));
      }
      if (res.statusCode < 200 || res.statusCode >= 300) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (c) => (body += c));
      res.on('end', () => {
        try { resolve(JSON.parse(body)); }
        catch (e) { reject(new Error(`Bad JSON from ${url}: ${e.message}`)); }
      });
    });
    req.on('timeout', () => req.destroy(new Error(`Timeout for ${url}`)));
    req.on('error', reject);
  });
}

// ------------------------------------------------------------------ template
/**
 * Inject SEO data into the built index.html template.
 * Replaces title/description/OG/twitter/canonical, adds JSON-LD before
 * </head>, and injects a visible (crawlable) content block inside #root.
 * React clears #root on mount, so users still get the full SPA.
 */
function renderHTML(template, { title, description, canonical, image, jsonLd, body }) {
  let html = template;
  const desc = oneLine(description);
  const img = image || `${SITE_ORIGIN}/logo.jpeg?v=3`;

  const setMeta = (attr, name, value) => {
    const re = new RegExp(`(<meta\\s+${attr}=["']${name}["']\\s+content=["'])[^"']*(["'][^>]*>)`, 'i');
    if (re.test(html)) html = html.replace(re, `$1${esc(value)}$2`);
  };

  // <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`);

  // standard + social meta
  setMeta('name', 'title', title);
  setMeta('name', 'description', desc);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:url', canonical);
  setMeta('property', 'og:image', img);
  setMeta('property', 'og:image:secure_url', img);
  setMeta('property', 'twitter:title', title);
  setMeta('property', 'twitter:description', desc);
  setMeta('property', 'twitter:url', canonical);
  setMeta('property', 'twitter:image', img);
  setMeta('property', 'linkedin:title', title);
  setMeta('property', 'linkedin:description', desc);
  setMeta('property', 'linkedin:image', img);

  // canonical
  html = html.replace(
    /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i,
    `<link rel="canonical" href="${esc(canonical)}" />`
  );

  // JSON-LD structured data (before </head>)
  if (jsonLd) {
    const block = `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;
    html = html.replace(/<\/head>/i, `    ${block}\n  </head>`);
  }

  // Crawlable SEO content inside #root, with a branded loading splash layered
  // ON TOP of it. Non-JS crawlers read the SEO text straight from the HTML
  // source; human visitors only ever see the splash during the brief moment
  // before the JS bundle loads. React clears #root on mount (createRoot), so
  // BOTH the splash and the SEO block are removed once the SPA takes over —
  // no flash of raw, unstyled prerender content.
  if (body) {
    const seo = `<div id="prerender-seo" style="max-width:880px;margin:0 auto;padding:32px 20px;font-family:Sora,Inter,system-ui,sans-serif;color:#161616;background:#F7F3E9;">${body}</div>`;
    const splash =
      `<div id="prerender-splash" style="position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#0B0C0D;">` +
        `<div style="width:46px;height:46px;border-radius:50%;border:3px solid rgba(239,213,138,0.22);border-top-color:#EFD58A;animation:pps .8s linear infinite;"></div>` +
        `<div style="color:#EFD58A;font-family:Sora,Inter,system-ui,sans-serif;font-size:13px;letter-spacing:.22em;text-transform:uppercase;font-weight:700;">Deals Off Market</div>` +
        `<style>@keyframes pps{to{transform:rotate(360deg)}}</style>` +
      `</div>`;
    html = html.replace(
      /<div id="root">\s*<\/div>/i,
      `<div id="root">${seo}${splash}</div>`
    );
  }

  return html;
}

// ------------------------------------------------------------------ property content
function propertyAddress(p) {
  const a = p?.location?.address || {};
  return {
    line: [a.streetAddress, a.city, a.state, a.zipCode].filter(Boolean).join(', '),
    street: a.streetAddress || '',
    city: a.city || '',
    state: a.state || '',
    zip: a.zipCode || '',
  };
}

function propertyTypeName(p) {
  return p?.propertyType?.name || (typeof p?.propertyType === 'string' ? p.propertyType : '') || '';
}

function propertyImage(p) {
  const imgs = Array.isArray(p?.images) ? p.images.filter(Boolean) : [];
  const idx = Math.min(Math.max(0, Number(p?.mainPhotoIndex) || 0), Math.max(0, imgs.length - 1));
  return imgs[idx] || '';
}

function propertyMeta(p) {
  const addr = propertyAddress(p);
  const type = propertyTypeName(p);
  const beds = p?.bedrooms;
  const baths = p?.bathrooms;
  const area = p?.area;
  const priceTxt = money(p?.price);
  const titleBase = p?.title || addr.line || 'Off-Market Property';

  const specBits = [];
  if (beds != null && beds !== '') specBits.push(`${beds} bed`);
  if (baths != null && baths !== '') specBits.push(`${baths} bath`);
  if (area) specBits.push(`${Number(area).toLocaleString('en-US')} sqft`);
  const specLine = specBits.join(' · ');

  const titleParts = [titleBase];
  if (addr.city && addr.state) titleParts.push(`${addr.city}, ${addr.state}`);
  const title = `${titleParts.join(' | ')} — DealsOffMarket`;

  const descBits = [];
  if (priceTxt) descBits.push(priceTxt);
  if (type) descBits.push(type);
  if (specLine) descBits.push(specLine);
  if (addr.line) descBits.push(addr.line);
  const description =
    p?.description ||
    `Off-market real estate deal${addr.city ? ` in ${addr.city}` : ''}. ${descBits.join(' · ')}`;

  return { addr, type, beds, baths, area, priceTxt, title, specLine, description, image: propertyImage(p) };
}

function propertyJsonLd(p, canonical) {
  const m = propertyMeta(p);
  const about = {
    '@type': 'SingleFamilyResidence',
    name: p?.title || m.addr.line || 'Property',
  };
  if (m.addr.line) {
    about.address = {
      '@type': 'PostalAddress',
      streetAddress: m.addr.street || undefined,
      addressLocality: m.addr.city || undefined,
      addressRegion: m.addr.state || undefined,
      postalCode: m.addr.zip || undefined,
      addressCountry: 'US',
    };
  }
  if (m.beds != null && m.beds !== '') about.numberOfBedrooms = Number(m.beds) || undefined;
  if (m.baths != null && m.baths !== '') about.numberOfBathroomsTotal = Number(m.baths) || undefined;
  if (m.area) about.floorSize = { '@type': 'QuantitativeValue', value: Number(m.area) || undefined, unitCode: 'FTK' };

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p?.title || m.addr.line || 'Off-Market Property',
    url: canonical,
    description: oneLine(m.description, 500),
    about,
  };
  const img = propertyImage(p);
  if (img) ld.image = [img];
  if (p?.createdAt) ld.datePosted = p.createdAt;
  const priceNum = Number(p?.price) || 0;
  if (priceNum > 0) {
    ld.offers = {
      '@type': 'Offer',
      price: Math.round(priceNum),
      priceCurrency: 'USD',
      availability: p?.propertyStatus === 'sold' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      url: canonical,
    };
  }
  return ld;
}

function propertyBody(p) {
  const m = propertyMeta(p);
  const rows = [];
  if (m.priceTxt) rows.push(`<li><strong>Asking Price:</strong> ${esc(m.priceTxt)}</li>`);
  if (money(p?.arv)) rows.push(`<li><strong>ARV:</strong> ${esc(money(p.arv))}</li>`);
  if (money(p?.rent)) rows.push(`<li><strong>Rent / mo:</strong> ${esc(money(p.rent))}</li>`);
  if (money(p?.rehab)) rows.push(`<li><strong>Rehab Estimate:</strong> ${esc(money(p.rehab))}</li>`);
  if (m.beds != null && m.beds !== '') rows.push(`<li><strong>Bedrooms:</strong> ${esc(m.beds)}</li>`);
  if (m.baths != null && m.baths !== '') rows.push(`<li><strong>Bathrooms:</strong> ${esc(m.baths)}</li>`);
  if (m.area) rows.push(`<li><strong>Area:</strong> ${esc(Number(m.area).toLocaleString('en-US'))} sqft</li>`);
  if (p?.year) rows.push(`<li><strong>Year Built:</strong> ${esc(p.year)}</li>`);
  if (m.type) rows.push(`<li><strong>Type:</strong> ${esc(m.type)}</li>`);

  const imgTag = m.image
    ? `<img src="${esc(m.image)}" alt="${esc(p?.title || m.addr.line)}" style="max-width:100%;height:auto;border-radius:12px;margin:16px 0;" />`
    : '';

  return `
    <p style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#7B5A1F;font-weight:700;">Off-Market Real Estate Deal</p>
    <h1 style="font-size:30px;line-height:1.15;margin:8px 0;color:#161616;">${esc(p?.title || m.addr.line || 'Off-Market Property')}</h1>
    ${m.addr.line ? `<p style="font-size:16px;color:#3A3A3A;margin:0 0 8px;">${esc(m.addr.line)}</p>` : ''}
    ${m.priceTxt ? `<p style="font-size:24px;font-weight:800;color:#7B5A1F;margin:0 0 12px;">${esc(m.priceTxt)}</p>` : ''}
    ${imgTag}
    ${rows.length ? `<ul style="list-style:none;padding:0;line-height:1.9;font-size:15px;color:#3A3A3A;">${rows.join('')}</ul>` : ''}
    ${p?.description ? `<h2 style="font-size:18px;margin:16px 0 6px;color:#161616;">About This Property</h2><p style="line-height:1.7;color:#3A3A3A;">${esc(p.description)}</p>` : ''}
    <p style="margin-top:24px;color:#7C786E;">View full details, photos, comps and investor metrics on <a href="${esc(SITE_ORIGIN)}" style="color:#7B5A1F;">DealsOffMarket</a>.</p>
  `;
}

// ------------------------------------------------------------------ static pages
function staticPages(properties) {
  // A few featured listing links so crawlers discover property pages even
  // from the homepage HTML (in addition to the sitemap).
  const featured = properties
    .slice(0, 60)
    .map((p) => {
      const m = propertyMeta(p);
      return `<li><a href="/property/${esc(p._id)}" style="color:#7B5A1F;">${esc(p.title || m.addr.line || 'Off-Market Property')}${m.addr.city ? ` — ${esc(m.addr.city)}, ${esc(m.addr.state)}` : ''}</a></li>`;
    })
    .join('');

  const heading = (eyebrow, h1, sub) => `
    <p style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#7B5A1F;font-weight:700;">${esc(eyebrow)}</p>
    <h1 style="font-size:32px;line-height:1.15;margin:8px 0 12px;color:#161616;">${esc(h1)}</h1>
    <p style="font-size:17px;line-height:1.7;color:#3A3A3A;">${esc(sub)}</p>`;

  return [
    {
      route: '', // homepage -> dist/index.html
      title: 'Deals Off Market - Find Off-Market Real Estate Deals',
      description:
        'Discover exclusive off-market real estate deals before they hit the market. Access premium investment properties and unique off-market listings across the US.',
      body: `
        ${heading('Off-Market Real Estate Marketplace', 'Find Off-Market Real Estate Deals Before Anyone Else', 'DealsOffMarket connects investors with exclusive off-market and wholesale property deals across the United States. Browse active listings, set your Buy Box, and get matched with deals that fit your criteria.')}
        ${featured ? `<h2 style="font-size:20px;margin:24px 0 8px;color:#161616;">Featured Off-Market Listings</h2><ul style="line-height:1.9;font-size:15px;">${featured}</ul>` : ''}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'RealEstateAgent',
        name: 'Deals Off Market',
        url: `${SITE_ORIGIN}/`,
        image: `${SITE_ORIGIN}/logo.jpeg?v=3`,
        areaServed: 'US',
        description:
          'Off-market real estate marketplace connecting investors with exclusive wholesale and off-market property deals.',
      },
    },
    {
      route: 'search',
      title: 'Search Off-Market Properties for Sale | DealsOffMarket',
      description:
        'Search and filter exclusive off-market real estate deals by location, price, property type and bedrooms. New wholesale investment properties added regularly.',
      body: heading(
        'Browse Listings',
        'Search Off-Market Properties for Sale',
        'Filter exclusive off-market and wholesale real estate deals by location, price, property type and beds/baths. Find your next investment property on DealsOffMarket.'
      ),
    },
    {
      route: 'our-services',
      title: 'Our Services | DealsOffMarket',
      description:
        'Learn how DealsOffMarket helps real estate investors and sellers with off-market deal sourcing, Buy Box matching and exclusive listing distribution.',
      body: heading(
        'What We Do',
        'Our Services',
        'DealsOffMarket helps investors source exclusive off-market deals and helps sellers reach a private network of serious cash buyers.'
      ),
    },
    {
      route: 'contact',
      title: 'Contact DealsOffMarket | Off-Market Real Estate',
      description:
        'Get in touch with DealsOffMarket for off-market real estate deals, partnerships and investor support.',
      body: heading('Get In Touch', 'Contact DealsOffMarket', 'Have a question about off-market deals or want to list a property? Reach out to the DealsOffMarket team.'),
    },
    {
      route: 'sellmyohiodeal',
      title: 'Sell My Ohio House Fast for Cash | DealsOffMarket',
      description:
        'Sell your Ohio house fast for cash — no repairs, no agent fees, no hassle. Get a fair cash offer from DealsOffMarket and close on your timeline.',
      body: heading(
        'Sell Your Ohio Property',
        'Sell My Ohio House Fast for Cash',
        'Need to sell your Ohio house fast? Get a fair, no-obligation cash offer — no repairs, no agent commissions, and close on your schedule with DealsOffMarket.'
      ),
    },
    {
      route: 'exclusive-deals',
      title: 'Get Exclusive Off-Market Deals | DealsOffMarket',
      description:
        'Join DealsOffMarket to receive exclusive off-market and wholesale real estate deals matched to your Buy Box — straight to your inbox.',
      body: heading(
        'Exclusive Investor Access',
        'Get Exclusive Off-Market Deals',
        'Set your Buy Box and get exclusive off-market and wholesale real estate deals matched to your criteria, delivered before they hit the open market.'
      ),
    },
    {
      route: 'privacy-policy',
      title: 'Privacy Policy | DealsOffMarket',
      description: 'Read the DealsOffMarket privacy policy covering how we collect, use and protect your information.',
      body: heading('Legal', 'Privacy Policy', 'How DealsOffMarket collects, uses and protects your personal information.'),
    },
    {
      route: 'terms-of-use',
      title: 'Terms of Use | DealsOffMarket',
      description: 'Read the DealsOffMarket terms of use governing your access to and use of our platform.',
      body: heading('Legal', 'Terms of Use', 'The terms that govern your access to and use of the DealsOffMarket platform.'),
    },
    {
      route: 'refund-policy',
      title: 'Refund & Cancellation Policy | DealsOffMarket',
      description: 'Read the DealsOffMarket refund and cancellation policy for subscriptions and paid services.',
      body: heading('Legal', 'Refund & Cancellation Policy', 'Our policy on refunds and cancellations for paid DealsOffMarket services.'),
    },
  ];
}

// ------------------------------------------------------------------ sitemap / robots
function buildSitemap(staticRoutes, properties) {
  const urls = [];
  const add = (loc, priority) =>
    urls.push(`  <url><loc>${esc(loc)}</loc><changefreq>daily</changefreq><priority>${priority}</priority></url>`);

  add(`${SITE_ORIGIN}/`, '1.0');
  staticRoutes
    .filter((r) => r.route && !['privacy-policy', 'terms-of-use', 'refund-policy'].includes(r.route))
    .forEach((r) => add(`${SITE_ORIGIN}/${r.route}`, '0.7'));
  properties.forEach((p) => add(`${SITE_ORIGIN}/property/${p._id}`, '0.8'));

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function buildRobots() {
  return `User-agent: *\nAllow: /\nDisallow: /user/\nDisallow: /login\nDisallow: /signup\nDisallow: /reset\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
}

// ------------------------------------------------------------------ fetch listings
async function fetchAllProperties() {
  // /property/search is the public listing endpoint. It returns FULL
  // property objects (title, price, beds/baths, area, images, location,
  // propertyType, description, arv/rent/rehab, year, status, slug…), so a
  // single page gives us everything needed to prerender each listing.
  // (/property/get is single-by-id only; there is no list variant.)
  const all = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `${API_BASE}/property/search?page=${page}&limit=${PAGE_LIMIT}`;
    let json;
    try {
      json = await getJSON(url);
    } catch (e) {
      if (page === 1) throw e; // first page failing = treat as API down
      break; // later page failing = stop, keep what we have
    }
    const arr = Array.isArray(json?.data)
      ? json.data
      : json?.data?.properties || json?.data?.docs || json?.data?.results || [];
    const valid = arr.filter((p) => p && p._id);
    all.push(...valid);
    if (valid.length < PAGE_LIMIT) break;
  }
  // De-dupe by _id just in case.
  const seen = new Set();
  return all.filter((p) => {
    const id = String(p._id);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

// ------------------------------------------------------------------ main
async function main() {
  if (process.env.PRERENDER_DISABLE === '1') {
    console.log('[prerender] PRERENDER_DISABLE=1 — skipping.');
    return;
  }
  if (!existsSync(DIST)) {
    console.warn('[prerender] dist/ not found — run after `vite build`. Skipping.');
    return;
  }
  const templatePath = path.join(DIST, 'index.html');
  if (!existsSync(templatePath)) {
    console.warn('[prerender] dist/index.html not found. Skipping.');
    return;
  }
  const template = await readFile(templatePath, 'utf8');

  let properties = [];
  try {
    properties = await fetchAllProperties();
    console.log(`[prerender] fetched ${properties.length} properties from ${API_BASE}`);
  } catch (e) {
    console.warn(`[prerender] could not fetch properties (${e.message}). Prerendering static pages only.`);
  }

  // 1) Property pages -> dist/property/<id>/index.html
  let okCount = 0;
  for (const p of properties) {
    try {
      const canonical = `${SITE_ORIGIN}/property/${p._id}`;
      const m = propertyMeta(p);
      const html = renderHTML(template, {
        title: m.title,
        description: m.description,
        canonical,
        image: m.image,
        jsonLd: propertyJsonLd(p, canonical),
        body: propertyBody(p),
      });
      const dir = path.join(DIST, 'property', String(p._id));
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, 'index.html'), html, 'utf8');
      okCount++;
    } catch (e) {
      console.warn(`[prerender] failed property ${p?._id}: ${e.message}`);
    }
  }
  if (properties.length) console.log(`[prerender] wrote ${okCount}/${properties.length} property pages`);

  // 2) Static / landing pages
  const pages = staticPages(properties);
  for (const pg of pages) {
    try {
      const canonical = pg.route ? `${SITE_ORIGIN}/${pg.route}` : `${SITE_ORIGIN}/`;
      const html = renderHTML(template, {
        title: pg.title,
        description: pg.description,
        canonical,
        image: `${SITE_ORIGIN}/logo.jpeg?v=3`,
        jsonLd: pg.jsonLd || null,
        body: pg.body,
      });
      if (!pg.route) {
        await writeFile(templatePath, html, 'utf8'); // homepage overwrites index.html
      } else {
        const dir = path.join(DIST, pg.route);
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, 'index.html'), html, 'utf8');
      }
    } catch (e) {
      console.warn(`[prerender] failed static page "${pg.route}": ${e.message}`);
    }
  }
  console.log(`[prerender] wrote ${pages.length} static pages`);

  // 3) sitemap.xml + robots.txt
  try {
    await writeFile(path.join(DIST, 'sitemap.xml'), buildSitemap(pages, properties), 'utf8');
    await writeFile(path.join(DIST, 'robots.txt'), buildRobots(), 'utf8');
    console.log('[prerender] wrote sitemap.xml + robots.txt');
  } catch (e) {
    console.warn(`[prerender] sitemap/robots failed: ${e.message}`);
  }

  console.log('[prerender] done.');
}

main().catch((e) => {
  // Never fail the build because of prerendering.
  console.warn(`[prerender] non-fatal error: ${e.message}`);
});
