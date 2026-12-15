import { useCallback, useEffect, useState } from 'react';
import { CASE_STUDIES, ZKREDENTIAL } from '../data/caseStudies';
import { PROJECT_LEADS } from '../data/projectLeads';
import { SHOWCASE } from '../data/showcase';
import { caseStudySeo, dbProjectSeo } from '../seo/site';
import { getSlug } from './slug';

/*
 * Every project in one shape, whether it is a hand-written case study or a database row, so the
 * home page, the archive and the project pages all read the same list.
 */

const paragraphsOf = (text = '') =>
  text
    .replace(/<[^>]*>/g, ' ')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

const fromCaseStudy = ([slug, study]) => ({
  slug,
  name: study.title,
  lead: study.lead,
  category: study.category,
  tech: study.technologies,
  paragraphs: paragraphsOf(study.description),
  highlights: study.highlights,
  code: study.code,
  image: study.image,
  github: study.github,
  live: study.live,
  seo: caseStudySeo(study, slug),
});

const fromRow = (row) => {
  const slug = getSlug(row.title);
  const extra = PROJECT_LEADS[slug];
  const seo = dbProjectSeo(row, slug);
  return {
    slug,
    // "Viewlytics — Real-time Analytics on ScyllaDB" is a name plus a tagline
    name: row.title.split(' — ')[0].trim(),
    lead: extra?.lead || row.subtitle,
    category: row.category,
    tech: row.technologies?.length ? row.technologies : extra?.tech || [],
    paragraphs: paragraphsOf(row.description),
    highlights: [],
    image: row.image_url,
    github: seo.github,
    live: seo.live,
    seo,
  };
};

// Showcase first, then two more case studies, then everything else
const FIRST = [...SHOWCASE, 'zkredential', 'zeroleak'];
const rank = (p) => (FIRST.includes(p.slug) ? FIRST.indexOf(p.slug) : FIRST.length);

const byRank = (a, b) => rank(a) - rank(b); // the sort is stable: display_order is kept within each group

export const STATIC_PROJECTS = [['zkredential', ZKREDENTIAL], ...Object.entries(CASE_STUDIES)]
  .map(fromCaseStudy)
  .sort(byRank);

/** The home page's projects. They all have case studies, so nothing has to load first. */
export const SHOWCASE_PROJECTS = STATIC_PROJECTS.filter((p) => SHOWCASE.includes(p.slug));

const merge = (rows) => {
  const taken = new Set(STATIC_PROJECTS.map((p) => p.slug));
  const all = [...rows.map(fromRow).filter((p) => p.slug && !taken.has(p.slug)), ...STATIC_PROJECTS];
  return all.sort(byRank);
};

let request = null;

const loadProjects = () => {
  request ??= (async () => {
    const { supabase } = await import('./supabaseClient');
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) throw error;
    return merge(data || []);
  })().catch((err) => {
    request = null; // let the next attempt try again
    throw err;
  });
  return request;
};

/** Case studies are available at once; database projects join when they arrive. */
export function useProjects() {
  const [state, setState] = useState({ projects: STATIC_PROJECTS, loading: true, error: false });

  const load = useCallback(() => {
    let alive = true;
    loadProjects().then(
      (projects) => alive && setState({ projects, loading: false, error: false }),
      (err) => {
        console.error('Could not load projects:', err);
        if (alive) setState({ projects: STATIC_PROJECTS, loading: false, error: true });
      }
    );
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => load(), [load]);

  const retry = () => {
    setState((s) => ({ ...s, loading: true, error: false }));
    load();
  };

  return { ...state, retry };
}
