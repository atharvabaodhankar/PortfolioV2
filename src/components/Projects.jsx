import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import TransitionLink from './TransitionLink';
import { refreshInOrder } from '../lib/scrollOrder';
import { projectImage } from '../lib/projectImage';
import { useProjects } from '../lib/projects';
import './Projects.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * Selected Works — a stack of full-screen sheets. Each project covers the one before it, which
 * tips back and shrinks underneath. The stacking is plain position: sticky, so nothing is pinned
 * and the page still works if scripts are slow. Which projects appear is set in the admin panel.
 */

const SHOWN = 4;

export default function Projects() {
  const sectionRef = useRef(null);
  const { projects, loading, error, retry } = useProjects();
  const featured = projects.filter((p) => p.featured).slice(0, SHOWN);

  useGSAP(
    () => {
      if (loading) return undefined;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const list = sectionRef.current.querySelector('.works-stack');
        if (!list) return;
        const sheets = gsap.utils.toArray('.works-sheet', list);
        // Sticky items report a moving position, so every trigger is measured from the list itself
        const span = (i) => ({
          trigger: list,
          start: () => `top+=${i * (list.offsetHeight / sheets.length)} top`,
          end: () => `top+=${(i + 1) * (list.offsetHeight / sheets.length)} top`,
          scrub: true,
          invalidateOnRefresh: true,
        });

        sheets.forEach((sheet, i) => {
          gsap.from(sheet.querySelector('.works-print'), {
            yPercent: 45,
            rotation: i % 2 ? -9 : 9,
            ease: 'none',
            scrollTrigger: span(i - 1),
          });
          if (i < sheets.length - 1) {
            gsap.to(sheet, { scale: 0.9, rotation: i % 2 ? 2.5 : -2.5, ease: 'none', scrollTrigger: span(i) });
          }
        });
      });

      refreshInOrder();
      return () => mm.revert();
    },
    { dependencies: [loading, featured.length], scope: sectionRef, revertOnUpdate: true }
  );

  return (
    <section ref={sectionRef} id="projects" className="works" aria-labelledby="works-title">
      <header className="works-head">
        <h2 id="works-title" className="font-arsenica">
          Selected Works
        </h2>
      </header>

      {loading && <div className="works-loading" aria-busy="true" style={{ height: `${SHOWN * 100}svh` }} />}

      {error && (
        <div className="works-error">
          <p>The projects didn’t load. Check your connection, then try again.</p>
          <button type="button" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {featured.length > 0 && (
        <ol className="works-stack">
          {featured.map((project) => (
            <li key={project.slug} className="works-slot">
              <TransitionLink to={`/projects/${project.slug}`} className="works-sheet">
                <h3 className="works-name font-arsenica" style={{ '--chars': project.name.length }}>
                  {project.name}
                </h3>
                <div className="works-about">
                  <p className="works-lead">{project.lead}</p>
                  {project.tech.length > 0 && <p className="works-tech">{project.tech.slice(0, 4).join(', ')}</p>}
                  <span className="works-open">See the project</span>
                </div>
                <div className="works-print">
                  <img {...projectImage(project.image, 1600)} alt="" decoding="async" loading="lazy" />
                </div>
              </TransitionLink>
            </li>
          ))}
        </ol>
      )}

      <TransitionLink to="/projects" className="works-all">
        <span className="font-arsenica">Everything else</span>
        <span className="works-all-note">{loading || error ? 'All projects' : `All ${projects.length} projects`}</span>
      </TransitionLink>
    </section>
  );
}
