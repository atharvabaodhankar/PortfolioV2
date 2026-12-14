# atharvabaodhankar.me

Personal portfolio of Atharva Baodhankar, built with React 19, Vite, Tailwind CSS v4, GSAP and Lenis.
Project, skill and work data come from Supabase and are edited in the admin area at `/admin`.

## Commands

```sh
npm install
npm run dev      # dev server on http://localhost:3000
npm run build    # production build in dist/
npm run lint
```

`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` must be set in `.env`.

## Custom cursor

`src/components/Cursor.jsx` draws the cursor on desktop (fine pointer, 768px and wider).
Components opt in with attributes:

| Attribute | Effect |
| --- | --- |
| `data-cursor="text"` | Large circle sized from the element's font size (also h1-h3) |
| `data-cursor="view"` / `"copy"` | Circle with a label; override the text with `data-cursor-label` |
| `data-cursor-hide` | Hides the cursor over the element (also images and media) |

Links and buttons grow the cursor without any attribute.

## SEO

The site is a client-rendered SPA, so `scripts/seo-plugin.js` prerenders what crawlers need at build time:

- One HTML file per public route (`/`, `/projects`, every `/projects/<slug>`) with its own title, description,
  canonical, Open Graph, Twitter card and JSON-LD, plus a plain-text version of the page for crawlers that
  don't run JavaScript. Vercel serves them at clean URLs (`cleanUrls` in `vercel.json`).
- `sitemap.xml`, generated from the same routes.

Page metadata lives in one place, `src/seo/site.js`, and both the prerenderer and the React `<SEO>` component use it.
Hand-written case studies are in `src/data/caseStudies.js`; database projects are fetched from Supabase during
the build, so **redeploy after adding or renaming a project** to update its page and the sitemap.

`public/og-image.png` (1200×630) is rendered from `scripts/og-image.html`.
