// Turns database rows and hand-written case studies into one list of projects. Plain data with no
// React, so the pages, the admin panel and the build-time prerenderer all get the same answer.
//
// Once projects have been imported in the admin panel, every row carries `details` and the database
// decides everything. Until then, and whenever it can't be reached, data/caseStudies.js and
// data/showcase.js do.

import { CASE_STUDIES, ZKREDENTIAL } from '../data/caseStudies.js';
import { PROJECT_LEADS } from '../data/projectLeads.js';
import { DEFAULT_COLOR, PROJECT_COLORS } from '../data/projectColors.js';
import { SHOWCASE } from '../data/showcase.js';
import { caseStudySeo, clampDescription, dbProjectSeo } from '../seo/site.js';
import { getSlug } from './slug.js';

const paragraphsOf = (text) =>
  (text || '')
    .replace(/<[^>]*>/g, ' ')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

// "Viewlytics — Real-time Analytics on ScyllaDB" is a name plus a tagline
const nameOf = (title) => title.split(' — ')[0].trim();

const fromCaseStudy = ([slug, study]) => ({
  slug,
  name: study.title,
  subtitle: study.subtitle,
  lead: study.lead,
  category: study.category,
  tech: study.technologies,
  paragraphs: paragraphsOf(study.description),
  highlights: study.highlights,
  code: study.code,
  image: study.image,
  github: study.github,
  live: study.live,
  color: PROJECT_COLORS[slug] || DEFAULT_COLOR,
  seoTitle: study.seoTitle,
  seoDescription: study.seoDescription,
  seo: caseStudySeo(study, slug),
});

const fromPlainRow = (row) => {
  const slug = getSlug(row.title);
  const extra = PROJECT_LEADS[slug];
  const seo = dbProjectSeo(row, slug);
  return {
    slug,
    name: nameOf(row.title),
    subtitle: row.subtitle,
    lead: extra?.lead || row.subtitle,
    category: row.category,
    tech: row.technologies?.length ? row.technologies : extra?.tech || [],
    paragraphs: paragraphsOf(row.description),
    highlights: [],
    image: row.image_url,
    github: seo.github,
    live: seo.live,
    color: PROJECT_COLORS[slug] || DEFAULT_COLOR,
    seo,
  };
};

/** A row that has been imported or saved in the admin panel. */
export const fromManagedRow = (row) => {
  const d = row.details;
  const slug = d.slug || getSlug(row.title);
  const base = dbProjectSeo(row, slug);
  const github = d.github || undefined;
  const live = d.live || undefined;
  return {
    slug,
    name: nameOf(row.title),
    subtitle: row.subtitle,
    lead: d.lead || row.subtitle,
    category: row.category,
    tech: row.technologies || [],
    paragraphs: paragraphsOf(row.description),
    highlights: d.highlights || [],
    code: d.code?.text ? d.code : undefined,
    image: row.image_url || undefined,
    github,
    live,
    color: d.color || DEFAULT_COLOR,
    seoTitle: d.seoTitle,
    seoDescription: d.seoDescription,
    seo: {
      ...base,
      pageTitle: d.seoTitle || base.pageTitle,
      description: d.seoDescription ? clampDescription(d.seoDescription) : base.description,
      github,
      live,
      dateCreated: undefined, // the row's date is when it was imported, not when the project began
    },
  };
};

/** The row for a project: the exact reverse of fromManagedRow. */
export const toManagedRow = (project, { id, featured, order }) => ({
  id,
  title: project.seo.title,
  subtitle: project.subtitle || '',
  description: project.paragraphs.join('\n\n'),
  image_url: project.image || '',
  link: project.live || project.github || '',
  category: project.category || '',
  technologies: project.tech,
  is_featured: featured,
  display_order: order,
  details: {
    slug: project.slug,
    lead: project.lead || '',
    highlights: project.highlights,
    github: project.github || '',
    live: project.live || '',
    color: project.color,
    code: project.code || null,
    seoTitle: project.seoTitle || '',
    seoDescription: project.seoDescription || '',
  },
});

// Showcase first, then two more case studies, then everything else
const FIRST = [...SHOWCASE, 'zkredential', 'zeroleak'];
const rank = (p) => (FIRST.includes(p.slug) ? FIRST.indexOf(p.slug) : FIRST.length);
const byRank = (a, b) => rank(a) - rank(b); // stable, so display_order is kept within each group

const STUDIES = [['zkredential', ZKREDENTIAL], ...Object.entries(CASE_STUDIES)].map(fromCaseStudy).sort(byRank);
const pick = (projects) => projects.filter((p) => SHOWCASE.includes(p.slug));

/** What the site shows before the database answers, and if it never does. */
export const FALLBACK = { projects: STUDIES, showcase: pick(STUDIES) };

export const isManaged = (rows) => rows.some((row) => row.details);

/** Home-page projects first, each group in its saved order. */
export const sortRows = (rows) =>
  [...rows].sort((a, b) => b.is_featured - a.is_featured || a.display_order - b.display_order);

/** @returns {{ projects: object[], showcase: object[] }} `rows` in display_order */
export const buildProjects = (rows) => {
  if (isManaged(rows)) {
    const sorted = sortRows(rows.filter((row) => row.details));
    const projects = sorted.map(fromManagedRow);
    return { projects, showcase: projects.filter((_, i) => sorted[i].is_featured) };
  }
  const taken = new Set(STUDIES.map((p) => p.slug));
  const projects = [...rows.map(fromPlainRow).filter((p) => p.slug && !taken.has(p.slug)), ...STUDIES].sort(byRank);
  return { projects, showcase: pick(projects) };
};
