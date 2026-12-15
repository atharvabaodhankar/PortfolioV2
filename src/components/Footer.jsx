import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import TransitionLink from './TransitionLink';
import { EMAIL, SOCIALS } from '../lib/contact';
import './Footer.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * Footer — the name from the hero, edge to edge, in letters that stretch.
 * They grow out of the bottom edge as the footer arrives, then rise towards the cursor.
 * Two nested spans per letter keep the scroll growth and the cursor stretch from colliding.
 */

const NAME = 'ATHARVA';
const REST_HEIGHT = 1.5; // the letters stand taller than drawn
const MAX_STRETCH = 0.6; // extra height for the letter right under the cursor

const formatIST = () =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());

const SECTIONS = [
  { label: 'About', id: 'aboutme' },
  { label: 'Education', id: 'education' },
  { label: 'Contact', id: 'work' },
];

const scrollToTarget = (target) => {
  if (window.lenis) window.lenis.scrollTo(target, { duration: 1.6 });
  else if (target === 0) window.scrollTo({ top: 0, behavior: 'smooth' });
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
};

const Footer = () => {
  const footerRef = useRef(null);
  const [time, setTime] = useState(formatIST);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setTime(formatIST()), 5000);
    return () => clearInterval(id);
  }, []);

  useGSAP(
    () => {
      const footer = footerRef.current;
      const q = gsap.utils.selector(footer);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          q('.footer-grow'),
          { scaleY: 0.04 },
          {
            scaleY: REST_HEIGHT,
            ease: 'power2.out',
            stagger: { each: 0.09, from: 'center' },
            scrollTrigger: { trigger: footer, start: 'top 75%', end: 'bottom bottom', scrub: 0.6 },
          }
        );

        const letters = q('.footer-letter');
        const stretch = letters.map((el) => gsap.quickTo(el, 'scaleY', { duration: 0.7, ease: 'power3.out' }));
        let centers = [];
        const measure = () => {
          centers = letters.map((el) => {
            const r = el.getBoundingClientRect();
            return r.left + r.width / 2;
          });
        };
        const onMove = (e) => {
          if (e.pointerType !== 'mouse') return;
          if (!centers.length) measure();
          const rect = footer.getBoundingClientRect();
          // Calmer near the links at the top, full stretch over the name
          const near = gsap.utils.clamp(0, 1, (e.clientY - rect.top) / (rect.height * 0.55));
          const reach = window.innerWidth * 0.2;
          centers.forEach((c, i) => {
            const d = (e.clientX - c) / reach;
            stretch[i](1 + MAX_STRETCH * near * near * Math.exp(-d * d));
          });
        };
        const rest = () => stretch.forEach((to) => to(1));
        const invalidate = () => {
          centers = [];
        };

        footer.addEventListener('pointermove', onMove, { passive: true });
        footer.addEventListener('pointerleave', rest);
        window.addEventListener('resize', invalidate);
        return () => {
          footer.removeEventListener('pointermove', onMove);
          footer.removeEventListener('pointerleave', rest);
          window.removeEventListener('resize', invalidate);
        };
      });

      return () => mm.revert();
    },
    { scope: footerRef }
  );

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <footer ref={footerRef} className="footer">
      <div className="footer-top">
        <div className="footer-contact">
          <button
            type="button"
            className="footer-email font-arsenica"
            onClick={copyEmail}
            aria-label={`Copy email address ${EMAIL}`}
          >
            {EMAIL}
          </button>
          <p role="status">{copied ? 'Copied to your clipboard.' : 'Click the address to copy it.'}</p>
        </div>

        <nav className="footer-nav" aria-label="Footer">
          <ul>
            <li>
              <TransitionLink to="/projects">Projects</TransitionLink>
            </li>
            {SECTIONS.map(({ label, id }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget(`#${id}`);
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <ul>
            {SOCIALS.map(({ label, href }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="footer-name font-arsenica" aria-hidden="true">
        {NAME.split('').map((ch, i) => (
          <span key={i} className="footer-grow">
            <span className="footer-letter">{ch}</span>
          </span>
        ))}
      </div>

      <div className="footer-base">
        <p>It’s {time} in Solapur, India</p>
        <p>© {new Date().getFullYear()} Atharva Baodhankar</p>
        <button type="button" onClick={() => scrollToTarget(0)}>
          Back to top
        </button>
      </div>
    </footer>
  );
};

export default Footer;
