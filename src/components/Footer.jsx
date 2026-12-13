import React, { useEffect, useRef, useState } from 'react';
import TransitionLink from './TransitionLink';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Magnetic from './Magnetic';

gsap.registerPlugin(ScrollTrigger);

const EMAIL = 'baodhankaratharva@gmail.com';

const formatIST = () =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());

const Footer = () => {
  const containerRef = useRef(null);
  const footerRef = useRef(null);
  const emailRef = useRef(null);
  const [istTime, setIstTime] = useState(formatIST);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setIstTime(formatIST()), 1000);
    return () => clearInterval(id);
  }, []);

  useGSAP(
    () => {
      gsap.set(containerRef.current, { yPercent: -50 });

      const uncover = gsap.timeline({
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: true,
        },
      });

      uncover.to(containerRef.current, {
        yPercent: 0,
        ease: 'none',
      });

      const isMobile = window.matchMedia('(max-width: 768px)').matches;

      gsap.from('.footer-row', {
        opacity: 0,
        y: isMobile ? 20 : 30,
        stagger: 0.1,
        duration: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 75%',
        },
      });
    },
    { scope: footerRef }
  );

  const handleEmailEnter = () => {
    if (!emailRef.current) return;
    gsap.to(emailRef.current.querySelectorAll('.f-char-top'), {
      yPercent: -105,
      duration: 0.36,
      stagger: 0.012,
      ease: 'power3.out',
      overwrite: 'auto',
    });
    gsap.to(emailRef.current.querySelectorAll('.f-char-bot'), {
      yPercent: 0,
      duration: 0.36,
      stagger: 0.012,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleEmailLeave = () => {
    if (!emailRef.current) return;
    gsap.to(emailRef.current.querySelectorAll('.f-char-top'), {
      yPercent: 0,
      duration: 0.32,
      stagger: 0.01,
      ease: 'power3.out',
      overwrite: 'auto',
    });
    gsap.to(emailRef.current.querySelectorAll('.f-char-bot'), {
      yPercent: 105,
      duration: 0.32,
      stagger: 0.01,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const handleBackToTop = () => {
    if (window.lenis) {
      window.lenis.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer
      ref={footerRef}
      className="footer relative bg-[#0b0b0b] text-[#f5f5f5] overflow-hidden w-full z-10"
      style={{ minHeight: '100vh' }}
    >
      <div
        ref={containerRef}
        className="footer-container min-h-screen w-full flex flex-col justify-between px-4 py-8 sm:px-6 sm:py-12 md:px-[5vw] md:py-[6vw]"
      >
        {/* Row 1: Identity + Magnetic Back to Top */}
        <div className="footer-row footer-top flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div>
            <h2
              data-cursor="text"
              className="footer-h1 font-arsenica text-[2.5rem] xs:text-[3rem] sm:text-[3.5rem] md:text-[clamp(2.5rem,5vw,5rem)] leading-none md:leading-tight font-light bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent"
            >
              Atharva Baodhankar
            </h2>
            <p className="text-white/60 text-base sm:text-lg md:text-xl font-light tracking-wide mt-2">
              Web • Systems • Blockchain
            </p>
            <p className="text-white/40 text-sm sm:text-base font-light tracking-wider mt-3 max-w-md leading-relaxed">
              Designing systems that feel simple.
            </p>
          </div>

          <Magnetic strength={0.35}>
            <button
              type="button"
              data-magnetic="true"
              onClick={handleBackToTop}
              className="self-start px-5 py-2.5 border border-white/20 rounded-full text-xs font-mono uppercase tracking-[0.2em] text-white/80 hover:bg-white hover:text-[#0b0b0b] hover:border-white transition-colors duration-300 cursor-pointer"
            >
              Back to top ↑
            </button>
          </Magnetic>
        </div>

        {/* Row 2: Giant Email Line + Navigation Links */}
        <div className="footer-row footer-center my-8 md:my-0 flex-1 flex flex-col justify-center gap-10">
          <nav className="footer-links flex flex-col items-start md:items-end text-left md:text-right gap-2 w-full">
            {['Projects', 'About', 'Contact'].map((item) => {
              const isProjects = item === 'Projects';
              const Component = isProjects ? TransitionLink : 'a';
              const linkProps = isProjects
                ? { to: '/projects' }
                : { href: `#${item === 'Contact' ? 'work' : item.toLowerCase()}` };

              return (
                <Magnetic key={item} strength={0.2}>
                  <Component
                    {...linkProps}
                    className="group block text-[11vw] sm:text-[8.5vw] md:text-[7vw] leading-[0.85] opacity-80 hover:opacity-100 transition-opacity duration-500 cursor-pointer my-2 md:my-3"
                  >
                    <span className="hidden md:inline text-white/40 font-light mr-2 font-sans">/</span>
                    &nbsp;
                    <div className="relative inline-block overflow-hidden align-bottom">
                      <span className="block bg-gradient-to-b from-white via-white/80 to-white/40 bg-clip-text text-transparent transition-transform duration-500 ease-[0.76,0,0.24,1] group-hover:-translate-y-full font-arsenica">
                        {item}
                      </span>
                      <span className="block absolute top-0 left-0 w-full bg-gradient-to-b from-white via-white/80 to-white/40 bg-clip-text text-transparent transition-transform duration-500 ease-[0.76,0,0.24,1] translate-y-full group-hover:translate-y-0 font-arsenica">
                        {item}
                      </span>
                    </div>
                  </Component>
                </Magnetic>
              );
            })}
          </nav>

          {/* Giant Edge-to-Edge Email Line */}
          <div className="pt-6 border-t border-white/10">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.22em] text-white/40 mb-3">
              <span>Direct line</span>
              <span className={copied ? 'text-emerald-400' : 'text-white/40'}>
                {copied ? 'Copied to clipboard ✓' : 'Click to copy'}
              </span>
            </div>
            <button
              ref={emailRef}
              type="button"
              data-cursor="copy"
              onClick={handleCopyEmail}
              onMouseEnter={handleEmailEnter}
              onMouseLeave={handleEmailLeave}
              className="group w-full text-left font-arsenica text-[clamp(1.25rem,4.1vw,4rem)] leading-none tracking-tight text-white cursor-pointer focus:outline-none overflow-hidden py-1"
              aria-label={`Copy email address ${EMAIL}`}
            >
              <span className="inline-flex flex-wrap">
                {EMAIL.split('').map((char, i) => (
                  <span key={i} className="relative inline-block overflow-hidden">
                    <span
                      className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[110%]"
                      style={{ transitionDelay: `${i * 10}ms` }}
                    >
                      {char}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 inline-block text-white translate-y-[110%] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
                      style={{ transitionDelay: `${i * 10}ms` }}
                    >
                      {char}
                    </span>
                  </span>
                ))}
              </span>
            </button>
          </div>
        </div>

        {/* Row 3: Live Clock + Closing */}
        <div className="footer-row footer-bottom flex flex-col sm:flex-row justify-between items-start sm:items-end border-t border-white/10 pt-6 gap-4">
          <span className="text-xs font-mono text-white/45 tracking-[0.2em] uppercase tabular-nums">
            Solapur, IN · {istTime} IST
          </span>
          <span className="text-xs font-mono text-white/40 tracking-[0.2em] uppercase">
            Based in India — Building globally · © 2026
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
