import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import TransitionLink from './TransitionLink';
import { refreshInOrder } from '../lib/scrollOrder';
import { projectImage } from '../lib/projectImage';
import { useProjects } from '../lib/projects';
import { SHEETS } from '../data/showcase';
import { projectColors } from '../data/projectColors';
import './Projects.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * Selected Works — a stack of full-screen sheets. Each project covers the one before it, which
 * tips back and shrinks underneath. The stacking is plain position: sticky, so nothing is pinned
 * and the page still works if scripts are slow. Which projects appear is set in the admin panel.
 */

const Print = ({ project }) =>
  project.image ? (
    <img {...projectImage(project.image, 1600)} alt="" decoding="async" loading="lazy" />
  ) : (
    <pre className="works-code" aria-hidden="true">
      {project.code?.text ?? project.name}
    </pre>
  );

export default function Projects() {
  const sectionRef = useRef(null);
  const { projects, showcase, loading, error } = useProjects();
  const stack = showcase.slice(0, SHEETS);
  const pair = showcase.slice(SHEETS);
  const order = showcase.map((p) => p.slug).join();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const list = sectionRef.current.querySelector('.works-stack');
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
    { scope: sectionRef, dependencies: [order], revertOnUpdate: true }
  );

  return (
    <section ref={sectionRef} id="projects" className="works" aria-labelledby="works-title">
      <header className="works-head">
        <h2 id="works-title" className="font-arsenica">
          Selected Works
        </h2>
      </header>

      <ol className="works-stack">
        {stack.map((project) => (
          <li key={project.slug} className="works-slot">
            <TransitionLink
              to={`/projects/${project.slug}`}
              className="works-sheet"
              style={projectColors(project.color)}
            >
              <h3 className="works-name font-arsenica" style={{ '--chars': project.name.length }}>
                {project.name}
              </h3>
              <div className="works-about">
                <p className="works-lead">{project.lead}</p>
                {project.tech.length > 0 && <p className="works-tech">{project.tech.slice(0, 4).join(', ')}</p>}
                <span className="works-open">See the project</span>
              </div>
              <div className="works-print">
                <Print project={project} />
              </div>
            </TransitionLink>
          </li>
        ))}
      </ol>

      {pair.length > 0 && (
        <ul className="works-pair">
          {pair.map((project) => (
            <li key={project.slug}>
              <TransitionLink to={`/projects/${project.slug}`}>
                <Print project={project} />
                <h3 className="font-arsenica">{project.name}</h3>
                <p>{project.lead}</p>
              </TransitionLink>
            </li>
          ))}
        </ul>
      )}

      <TransitionLink to="/projects" className="works-all">
        <span className="font-arsenica">Everything else</span>
        <span className="works-all-note">{loading || error ? 'All projects' : `All ${projects.length} projects`}</span>
      </TransitionLink>
    </section>
  );
}
