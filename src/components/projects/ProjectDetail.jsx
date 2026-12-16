import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import Navbar from '../Navbar';
import Footer from '../Footer';
import NotFound from '../NotFound';
import SEO, { SITE_URL } from '../SEO';
import TransitionLink from '../TransitionLink';
import useFontsReady from '../../hooks/useFontsReady';
import { projectImage } from '../../lib/projectImage';
import { useProjects } from '../../lib/projects';
import { projectJsonLd } from '../../seo/site';
import { projectColors } from '../../data/projectColors';
import './ProjectDetail.css';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/*
 * One page for every project. The screenshot starts as a small tilted print under the title and
 * straightens out to full width as you scroll. Projects without a screenshot show their real code
 * on the same sheet.
 */

const linkLabel = (url) => {
  if (url.includes('npmjs.com')) return 'View on npm';
  if (url.includes('t.me')) return 'Open in Telegram';
  return 'Visit the site';
};

export default function ProjectDetail() {
  const slug = useParams().slug?.toLowerCase();
  const { projects, loading, error, retry } = useProjects();
  const index = projects.findIndex((p) => p.slug === slug);

  if (index < 0) {
    if (loading) return <main className="pj pj-wait" aria-busy="true" />;
    if (error) {
      return (
        <main className="pj pj-wait">
          <h1 className="font-arsenica">This project didn’t load</h1>
          <p>Check your connection, then try again.</p>
          <button type="button" className="pj-link" onClick={retry}>
            Try again
          </button>
        </main>
      );
    }
    return <NotFound />;
  }

  const next = loading ? null : projects[(index + 1) % projects.length];
  return <ProjectPage key={slug} project={projects[index]} next={next} />;
}

function ProjectPage({ project, next }) {
  const pageRef = useRef(null);
  const fontsReady = useFontsReady();
  const { name, lead, category, tech, paragraphs, highlights, code, image, github, live, seo, slug } = project;

  useEffect(() => {
    if (window.lenis) window.lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
  }, []);

  useGSAP(
    () => {
      if (!fontsReady) return undefined;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const title = new SplitText('.pj-title', { type: 'chars', mask: 'chars' });
        // The masks clip descenders, so they go as soon as the letters have landed
        gsap.from(title.chars, { yPercent: 110, duration: 1.1, stagger: 0.03, ease: 'expo.out', onComplete: () => title.revert() });
        gsap.from('.pj-intro > *', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.08, delay: 0.35, ease: 'power3.out' });

        const sheet = pageRef.current.querySelector('.pj-sheet');
        if (sheet) {
          gsap.from('.pj-figure', { y: 160, autoAlpha: 0, duration: 1.1, delay: 0.3, ease: 'expo.out' });
          gsap.fromTo(
            sheet,
            { scale: 0.66, rotation: -5 },
            {
              scale: 1,
              rotation: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: '.pj-figure',
                start: 'top bottom',
                end: 'top 12%',
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            }
          );
        }
        return () => title.revert();
      });

      return () => mm.revert();
    },
    { scope: pageRef, dependencies: [fontsReady], revertOnUpdate: true }
  );

  return (
    <div ref={pageRef}>
      <SEO
        title={seo.pageTitle}
        description={seo.description}
        url={`${SITE_URL}/projects/${slug}`}
        image={seo.image}
        imageAlt={`${name} screenshot`}
        type="article"
        publishedTime={seo.dateCreated}
        modifiedTime={seo.dateModified}
        jsonLd={projectJsonLd(seo)}
      />
      <Navbar />

      <main id="main" className="pj">
        <header className="pj-head">
          <h1 className="pj-title font-arsenica" style={{ '--chars': name.length }}>
            {name}
          </h1>
          <div className="pj-intro">
            <p className="pj-lead">{lead}</p>
            <div className="pj-links">
              {live && (
                <a className="pj-link pj-link-solid" href={live} target="_blank" rel="noopener noreferrer">
                  {linkLabel(live)}
                </a>
              )}
              {github && (
                <a className="pj-link" href={github} target="_blank" rel="noopener noreferrer">
                  Read the code
                </a>
              )}
            </div>
          </div>
        </header>

        {(image || code) && (
          <figure className="pj-figure">
            <div className={`pj-sheet ${image ? '' : 'pj-sheet-code'}`}>
              {image ? (
                <img
                  {...projectImage(image, 1800)}
                  alt={`Screenshot of ${name}`}
                  onLoad={() => ScrollTrigger.refresh()}
                />
              ) : (
                <CodeSheet code={code} />
              )}
            </div>
          </figure>
        )}

        <div className="pj-body">
          <dl className="pj-facts">
            {category && (
              <div>
                <dt>Type</dt>
                <dd>{category}</dd>
              </div>
            )}
            {tech.length > 0 && (
              <div>
                <dt>Built with</dt>
                <dd>{tech.join(', ')}</dd>
              </div>
            )}
          </dl>

          <div className="pj-story">
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {highlights.length > 0 && (
              <>
                <h2 className="font-arsenica">Worth knowing</h2>
                <ul>
                  {highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        {image && code && (
          <div className="pj-extra pj-sheet-code">
            <CodeSheet code={code} />
          </div>
        )}

        {/* Keeps its height while the list loads, so nothing jumps */}
        <nav className="pj-next" aria-label="More projects" style={projectColors(next?.color)}>
          {next && (
            <TransitionLink to={`/projects/${next.slug}`} className="pj-next-link">
              <span>Next project</span>
              <span className="pj-next-name font-arsenica" style={{ '--chars': next.name.length }}>
                {next.name}
              </span>
              <span className="pj-next-lead">{next.lead}</span>
            </TransitionLink>
          )}
          <TransitionLink to="/projects" className="pj-all">
            All projects
          </TransitionLink>
        </nav>
      </main>
      <Footer />
    </div>
  );
}

const CodeSheet = ({ code }) => (
  <>
    <p className="pj-file">{code.file}</p>
    <pre tabIndex={0} aria-label={`Code from ${code.file}`} data-lenis-prevent-horizontal>
      <code>{code.text}</code>
    </pre>
  </>
);
