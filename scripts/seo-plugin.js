// Vite plugin: build-time SEO for a client-rendered SPA.
//
// For every public route it writes an HTML file with that route's own <title>, description,
// canonical, Open Graph / Twitter tags and JSON-LD, plus a crawlable text version of the page inside
// #root. React replaces that text when it mounts; src/main.jsx removes the prerendered head tags
// (marked data-rh) just before React renders its own through react-helmet-async.
// Link-preview bots and AI crawlers that never run JavaScript see real content.
// Pages are written as dist/<route>.html and served at /<route> by Vercel's cleanUrls.
// It also writes dist/sitemap.xml from the same route list.
//
// Database projects are read from Supabase at build time; if that fails the build still succeeds
// with the hand-written pages only.

import fs from 'node:fs/promises';
import path from 'node:path';
import { loadEnv } from 'vite';
import {
  SITE_URL,
  SITE_NAME,
  LOCALE,
  TWITTER_HANDLE,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE,
  PERSON,
  ARCHIVE_SEO,
  absoluteUrl,
  homeJsonLd,
  archiveJsonLd,
  projectJsonLd,
  dbProjectSeo,
  caseStudySeo,
} from '../src/seo/site.js';
import { CASE_STUDIES, ZKREDENTIAL } from '../src/data/caseStudies.js';
import { getSlug } from '../src/lib/slug.js';

const HEAD_MARK = '<!--seo-head-->';
const BODY_MARK = '<!--seo-body-->';

const esc = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const stripHtml = (html = '') => String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

// JSON inside <script> must not be able to close the tag.
const jsonForScript = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

/* ------------------------------------------------------------------ */
/* Head                                                                */
/* ------------------------------------------------------------------ */

const renderHead = (route) => {
  const img = route.image ? { url: absoluteUrl(route.image), alt: route.title } : DEFAULT_IMAGE;
  const url = absoluteUrl(route.path);
  const meta = (attr, key, content) =>
    content ? `<meta data-rh="true" ${attr}="${key}" content="${esc(content)}" />` : '';

  return [
    `<title data-rh="true">${esc(route.pageTitle)}</title>`,
    meta('name', 'description', route.description),
    `<link data-rh="true" rel="canonical" href="${esc(url)}" />`,
    meta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1'),
    meta('property', 'og:type', route.type || 'website'),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:locale', LOCALE),
    meta('property', 'og:title', route.pageTitle),
    meta('property', 'og:description', route.description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', img.url),
    meta('property', 'og:image:alt', img.alt),
    img.width && meta('property', 'og:image:width', String(img.width)),
    img.height && meta('property', 'og:image:height', String(img.height)),
    img.type && meta('property', 'og:image:type', img.type),
    route.type === 'article' && meta('property', 'article:author', SITE_URL),
    meta('property', 'article:published_time', route.publishedTime),
    meta('property', 'article:modified_time', route.modifiedTime),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:creator', TWITTER_HANDLE),
    meta('name', 'twitter:title', route.pageTitle),
    meta('name', 'twitter:description', route.description),
    meta('name', 'twitter:image', img.url),
    meta('name', 'twitter:image:alt', img.alt),
    `<script data-rh="true" type="application/ld+json">${jsonForScript(route.jsonLd)}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');
};

/* ------------------------------------------------------------------ */
/* Crawlable body text                                                 */
/* ------------------------------------------------------------------ */

const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;

const contactNav = () => `
      <nav aria-label="Contact">
        <h2>Contact</h2>
        ${list([
          link(`mailto:${PERSON.email}`, PERSON.email),
          ...PERSON.sameAs.map((url) => link(url, url.replace(/^https?:\/\/(www\.)?/, ''))),
        ])}
      </nav>`;

const siteNav = () => `
      <nav aria-label="Site">${link('/', 'Home')} · ${link('/projects', 'Projects')}</nav>`;

const projectCard = (p) =>
  `${link(`/projects/${p.slug}`, p.title)}${p.subtitle ? ` — ${esc(p.subtitle)}` : ''}`;

const renderHomeBody = ({ featured }) => `
      <header>
        <h1>${esc(PERSON.name)} — Blockchain, Web3 &amp; Cloud Engineer</h1>
        <p>${esc(DEFAULT_DESCRIPTION)}</p>
      </header>
      <section>
        <h2>About</h2>
        <p>I'm ${esc(PERSON.name)}, a blockchain, Web3 and cloud engineer interested in designing scalable systems, exploring distributed architectures and building real-world technology products.</p>
        <p>From full-stack applications to blockchain infrastructure, I turn complex technical ideas into working products, with a focus on how systems are designed, how components communicate and how they scale.</p>
        <p>Focus areas: Blockchain Protocols, Web3 &amp; Smart Contracts, Cloud Infrastructure, Zero-Knowledge Systems, Distributed Systems, System Design. Based in ${esc(PERSON.locality)}, India.</p>
      </section>
      <section>
        <h2>Selected projects</h2>
        ${list(featured.map(projectCard))}
        <p>${link('/projects', 'See all projects')}</p>
      </section>
      <section>
        <h2>Education</h2>
        ${list(PERSON.education.map((e) => `${esc(e.credential)}, ${esc(e.name)}, ${esc(e.locality)}`))}
      </section>
      <section>
        <h2>Certifications</h2>
        ${list(PERSON.certifications.map((c) => link(c.url, c.name)))}
      </section>
      ${contactNav()}`;

const renderArchiveBody = ({ all }) => `
      ${siteNav()}
      <header>
        <h1>Projects by ${esc(PERSON.name)}</h1>
        <p>${esc(ARCHIVE_SEO.description)}</p>
      </header>
      <section>
        ${list(all.map(projectCard))}
      </section>
      ${contactNav()}`;

const renderProjectBody = (p) => `
      ${siteNav()}
      <article>
        <header>
          <h1>${esc(p.title)}</h1>
          ${p.subtitle ? `<p>${esc(p.subtitle)}</p>` : ''}
          ${p.category ? `<p>Category: ${esc(p.category)}</p>` : ''}
        </header>
        ${(p.paragraphs || []).map((para) => `<p>${esc(para)}</p>`).join('\n        ')}
        ${p.highlights?.length ? `<h2>Highlights</h2>${list(p.highlights.map(esc))}` : ''}
        ${p.technologies?.length ? `<h2>Technologies</h2><p>${esc(p.technologies.join(', '))}</p>` : ''}
        ${p.github || p.live ? `<h2>Links</h2>${list([p.github && link(p.github, 'Source code'), p.live && link(p.live, 'Live site')].filter(Boolean))}` : ''}
        <p>Built by ${link('/', PERSON.name)}.</p>
      </article>
      ${contactNav()}`;

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

const fetchDbProjects = async (env) => {
  if (!env) return []; // Dev server: no network call
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.warn('[seo] Supabase env vars missing; database projects are not prerendered.');
    return [];
  }
  try {
    const res = await fetch(`${url}/rest/v1/projects?select=*&order=display_order.asc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`[seo] Could not load projects from Supabase (${err.message}); continuing without them.`);
    return [];
  }
};

const buildRoutes = async (env) => {
  const today = new Date().toISOString().slice(0, 10);
  const rows = await fetchDbProjects(env);

  const studies = [
    { slug: 'zkredential', data: ZKREDENTIAL },
    ...Object.entries(CASE_STUDIES).map(([slug, data]) => ({ slug, data })),
  ].map(({ slug, data }) => ({
    ...caseStudySeo(data, slug),
    subtitle: data.subtitle,
    paragraphs: data.description.split('\n\n').map((s) => s.trim()).filter(Boolean),
    highlights: data.highlights,
    featured: true,
  }));

  const taken = new Set(studies.map((s) => s.slug));
  const dbProjects = rows
    .map((row) => ({ row, slug: getSlug(row.title) }))
    .filter(({ slug }) => slug && !taken.has(slug))
    .map(({ row, slug }) => ({
      ...dbProjectSeo(row, slug),
      subtitle: row.subtitle,
      paragraphs: [stripHtml(row.description)].filter(Boolean),
      featured: !!row.is_featured,
    }));

  const all = [...studies, ...dbProjects];
  const featured = all.filter((p) => p.featured);

  return [
    {
      path: '/',
      pageTitle: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      jsonLd: homeJsonLd(),
      body: renderHomeBody({ featured }),
      lastmod: today,
      priority: '1.0',
      changefreq: 'weekly',
    },
    {
      path: '/projects',
      pageTitle: ARCHIVE_SEO.pageTitle,
      description: ARCHIVE_SEO.description,
      jsonLd: archiveJsonLd(all),
      body: renderArchiveBody({ all }),
      lastmod: today,
      priority: '0.9',
      changefreq: 'weekly',
    },
    ...all.map((p) => ({
      path: `/projects/${p.slug}`,
      pageTitle: p.pageTitle,
      description: p.description,
      image: p.image,
      title: p.title,
      type: 'article',
      publishedTime: p.dateCreated,
      modifiedTime: p.dateModified,
      jsonLd: projectJsonLd(p),
      body: renderProjectBody(p),
      lastmod: (p.dateModified || today).slice(0, 10),
      priority: p.featured ? '0.8' : '0.6',
      changefreq: 'monthly',
    })),
  ];
};

const renderPage = (template, route) =>
  template
    .replace(HEAD_MARK, renderHead(route))
    .replace(BODY_MARK, `<div class="seo-static">${route.body}\n    </div>`);

const renderSitemap = (routes) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${esc(absoluteUrl(r.path))}</loc>
    <lastmod>${r.lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

/* ------------------------------------------------------------------ */
/* Plugin                                                              */
/* ------------------------------------------------------------------ */

export default function seoPlugin() {
  let config;
  let template = null;
  let routesPromise;

  return {
    name: 'portfolio-seo',

    configResolved(resolved) {
      config = resolved;
    },

    transformIndexHtml: {
      order: 'post',
      async handler(html) {
        if (config.command === 'serve') {
          // Dev: home tags only; Helmet sets per-page tags in the browser.
          const [home] = await buildRoutes(null);
          return html.replace(HEAD_MARK, renderHead(home)).replace(BODY_MARK, '');
        }
        template = html; // Asset tags are already injected; keep it for the other routes.
        routesPromise ??= buildRoutes(loadEnv(config.mode, config.root, 'VITE_'));
        const [home] = await routesPromise;
        return renderPage(html, home);
      },
    },

    async closeBundle() {
      if (config.command !== 'build' || !template) return;
      const routes = await routesPromise;
      const outDir = path.resolve(config.root, config.build.outDir);

      for (const route of routes.slice(1)) {
        const file = path.join(outDir, `${route.path}.html`);
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, renderPage(template, route));
      }
      await fs.writeFile(path.join(outDir, 'sitemap.xml'), renderSitemap(routes));
      console.log(`[seo] Prerendered ${routes.length} pages and sitemap.xml`);
    },
  };
}
