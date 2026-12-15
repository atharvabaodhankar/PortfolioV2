import { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import Footer from './Footer';
import Navbar from './Navbar';
import SEO, { SITE_URL } from './SEO';
import TransitionLink from './TransitionLink';
import useFontsReady from '../hooks/useFontsReady';
import { projectImage } from '../lib/projectImage';
import { useProjects } from '../lib/projects';
import { ARCHIVE_SEO, archiveJsonLd } from '../seo/site';
import './ProjectsArchive.css';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const ALL = 'All';

export default function ProjectsArchive() {
  const pageRef = useRef(null);
  const fontsReady = useFontsReady();
  const { projects, loading, error, retry } = useProjects();
  const [filter, setFilter] = useState(ALL);

  // Filters come from the projects themselves, so there is never one that finds nothing
  const filters = useMemo(
    () => [ALL, ...new Set(projects.map((p) => p.category).filter(Boolean))],
    [projects]
  );
  const shown = filter === ALL ? projects : projects.filter((p) => p.category === filter);

  useGSAP(
    () => {
      if (!fontsReady || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
      const title = new SplitText('.archive-title', { type: 'words', mask: 'words' });
      gsap.from(title.words, { yPercent: 110, duration: 1.1, stagger: 0.08, ease: 'expo.out', onComplete: () => title.revert() });
      return () => title.revert();
    },
    { scope: pageRef, dependencies: [fontsReady], revertOnUpdate: true }
  );

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.utils.toArray('.archive-print').forEach((print, i) => {
        gsap.from(print, {
          y: 90,
          rotation: i % 2 ? 4 : -4,
          autoAlpha: 0,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: { trigger: print.parentNode, start: 'top 92%' },
        });
      });
    },
    { scope: pageRef, dependencies: [filter, projects], revertOnUpdate: true }
  );

  return (
    <div ref={pageRef}>
      <SEO
        title={ARCHIVE_SEO.pageTitle}
        description={ARCHIVE_SEO.description}
        url={`${SITE_URL}/projects`}
        jsonLd={archiveJsonLd(projects.map((p) => ({ slug: p.slug, title: p.seo.title })))}
      />
      <Navbar />
      <main id="main" className="archive">
        <h1 className="archive-title font-arsenica">Everything I’ve built</h1>

        <div className="archive-filters" role="group" aria-label="Filter projects by type">
          {filters.map((name) => (
            <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>
              {name}
            </button>
          ))}
        </div>

        {error && (
          <div className="archive-error" role="alert">
            <p>Some projects didn’t load. Check your connection, then try again.</p>
            <button type="button" onClick={retry}>
              Try again
            </button>
          </div>
        )}

        <ul className="archive-grid" aria-busy={loading}>
          {shown.map((project) => (
            <li key={project.slug}>
              <TransitionLink to={`/projects/${project.slug}`} className="archive-item">
                <div className="archive-print">
                  {project.image ? (
                    <img {...projectImage(project.image, 1200)} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <span className="archive-plate font-arsenica" aria-hidden="true">
                      {project.name}
                    </span>
                  )}
                </div>
                <h2 className="font-arsenica">{project.name}</h2>
                <p>{project.lead}</p>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </div>
  );
}
