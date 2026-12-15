import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { useLoader } from '../context/LoaderContext';
import useParallaxTilt from '../hooks/useParallaxTilt';
import heroImg from '../assets/imgs/hero.webp';
import './Hero.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const scrollToSection = (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || !window.lenis) return;
  e.preventDefault();
  window.lenis.scrollTo(e.currentTarget.getAttribute('href'), { duration: 1.6 });
};

const Letters = ({ word }) =>
  word.split('').map((char, i) => (
    <span key={i} className="hero-mask">
      <span className="hero-letter">{char}</span>
    </span>
  ));

const Hero = () => {
  const { isLoaded } = useLoader();
  const heroRef = useRef(null);
  const photoRef = useParallaxTilt(heroRef, { tiltStrength: 10, moveStrength: 18, scale: 1.02, speed: 0.6 });

  useGSAP(
    () => {
      if (!isLoaded) return undefined;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .from('.hero-first .hero-letter', { yPercent: 110, duration: 1.3, stagger: 0.04 }, 0.35)
          .from('.hero-last .hero-letter', { yPercent: -110, duration: 1.3, stagger: 0.03 }, 0.35)
          .from('.hero-photo', { scale: 0, rotation: 14, duration: 1.4 }, 0.55)
          .from('.hero-say, .hero-go', { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.1 }, 1.1);

        // Leaving the hero: the two names slide apart and the photo comes forward
        const leaving = () => ({ trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: 0.5 });
        gsap.to('.hero-first', { xPercent: -7, ease: 'none', scrollTrigger: leaving() });
        gsap.to('.hero-last', { xPercent: 7, ease: 'none', scrollTrigger: leaving() });
        gsap.to('.hero-drift', { scale: 1.3, yPercent: 12, ease: 'none', scrollTrigger: leaving() });
      });

      return () => mm.revert();
    },
    { scope: heroRef, dependencies: [isLoaded] }
  );

  return (
    <header id="hero" ref={heroRef} className="hero">
      {/* Semantic H1 for screen readers and SEO crawlers */}
      <h1 className="sr-only">Atharva Baodhankar — Blockchain, Web3 &amp; Cloud Engineer</h1>

      <div aria-hidden="true" className="hero-name hero-first hero-hover font-arsenica">
        <Letters word="ATHARVA" />
      </div>

      <div className="hero-middle">
        <p className="hero-say">I build blockchain apps, zero-knowledge credentials and the cloud systems behind them.</p>
        <div className="hero-drift">
          <div className="hero-photo non-hover">
            <img ref={photoRef} src={heroImg} alt="Atharva Baodhankar" width="800" height="540" loading="eager" />
          </div>
        </div>
        <nav className="hero-go" aria-label="Start here">
          <a href="#projects" onClick={scrollToSection}>
            See the work
          </a>
          <a href="#work" onClick={scrollToSection}>
            Write to me
          </a>
        </nav>
      </div>

      <div aria-hidden="true" className="hero-name hero-last hero-hover font-arsenica">
        <Letters word="BAODHANKAR" />
      </div>
    </header>
  );
};

export default Hero;
