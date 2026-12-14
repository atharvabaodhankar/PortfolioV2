import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import workImg from '../assets/imgs/work.png';

gsap.registerPlugin(ScrollTrigger);

const INTENTS = [
  {
    id: 'product',
    index: '01',
    label: 'Build a product',
    headline: 'Let’s ship your next product.',
    subject: 'Product build — inquiry from portfolio',
  },
  {
    id: 'web3',
    index: '02',
    label: 'Web3 & ZK systems',
    headline: 'Let’s architect on-chain.',
    subject: 'Web3 / ZK architecture inquiry',
  },
  {
    id: 'audit',
    index: '03',
    label: 'Advisory & engineering',
    headline: 'Let’s solve hard problems.',
    subject: 'Engineering advisory inquiry',
  },
  {
    id: 'hello',
    index: '04',
    label: 'Just say hello',
    headline: 'Always down for a good conversation.',
    subject: 'Hello from your portfolio',
  },
];

const EMAIL = 'baodhankaratharva@gmail.com';
const MARQUEE_TEXT = 'AVAILABLE FOR WORK • BLOCKCHAIN • WEB3 • CLOUD • ';

const formatIST = () =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());

const Work = () => {
  const workRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const colorLayerRef = useRef(null);
  const emailRef = useRef(null);
  const tooltipRef = useRef(null);

  const [selectedIntent, setSelectedIntent] = useState(INTENTS[0]);
  const [emailCopied, setEmailCopied] = useState(false);
  const [emailHovered, setEmailHovered] = useState(false);
  const [istTime, setIstTime] = useState(formatIST);

  // Live ticking IST clock
  useEffect(() => {
    const id = setInterval(() => setIstTime(formatIST()), 1000);
    return () => clearInterval(id);
  }, []);

  // Scroll-in clip-path reveal + outlined marquee
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        workRef.current,
        { clipPath: 'inset(6% 3% 6% 3% round 24px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: workRef.current,
            start: 'top 85%',
            end: 'top 25%',
            scrub: 0.8,
          },
        }
      );

      gsap.to('.work-marquee-track', {
        xPercent: -50,
        repeat: -1,
        duration: 28,
        ease: 'none',
      });
    }, workRef);

    return () => ctx.revert();
  }, []);

  // Email hover state for cursor tooltip
  const handleEmailEnter = () => setEmailHovered(true);
  const handleEmailLeave = () => setEmailHovered(false);

  const handleEmailMove = (e) => {
    if (!tooltipRef.current) return;
    gsap.to(tooltipRef.current, {
      x: e.clientX + 14,
      y: e.clientY - 38,
      duration: 0.18,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(selectedIntent.subject)}`;
    }
  };

  // Portrait color-mask spotlight + subtle 3D tilt
  const handlePortraitMove = (e) => {
    if (!portraitWrapRef.current || !colorLayerRef.current) return;
    const rect = portraitWrapRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;

    colorLayerRef.current.style.clipPath = `circle(125px at ${x}px ${y}px)`;
    colorLayerRef.current.style.opacity = '1';

    gsap.to(portraitWrapRef.current, {
      rotationY: -nx * 10,
      rotationX: ny * 10,
      transformPerspective: 1000,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handlePortraitLeave = () => {
    if (colorLayerRef.current) {
      colorLayerRef.current.style.opacity = '0';
    }
    if (portraitWrapRef.current) {
      gsap.to(portraitWrapRef.current, {
        rotationY: 0,
        rotationX: 0,
        duration: 0.8,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  };

  const mailtoHref = `mailto:${EMAIL}?subject=${encodeURIComponent(selectedIntent.subject)}`;

  return (
    <section
      id="work"
      ref={workRef}
      className="relative bg-white text-[#0A0A0B] overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28"
    >
      {/* Subtle Film Grain Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.025] z-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Oversized Outlined Background Glyph */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-12 bottom-6 font-arsenica text-[42vw] md:text-[28vw] leading-none text-transparent z-0"
        style={{ WebkitTextStroke: '1px rgba(10, 10, 11, 0.045)' }}
      >
        @
      </span>

      {/* Top Outlined Marquee */}
      <div className="relative z-10 border-y border-black/10 py-4 md:py-5 overflow-hidden select-none mb-16 md:mb-24">
        <div className="work-marquee-track flex w-max whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} aria-hidden={dup === 1} className="flex items-center">
              {Array.from({ length: 4 }).map((_, i) => (
                <span
                  key={i}
                  className="font-arsenica text-3xl sm:text-4xl md:text-5xl tracking-wider uppercase px-3 text-transparent"
                  style={{ WebkitTextStroke: '1px rgba(10, 10, 11, 0.25)' }}
                >
                  {MARQUEE_TEXT}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Dynamic Headline + Functional Intent Tabs */}
          <div className="lg:col-span-7 space-y-10 order-2 lg:order-1">
            <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-[0.22em] text-black/55">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Available for work</span>
              <span className="text-black/25">/</span>
              <span className="tabular-nums">Solapur, IN · {istTime} IST</span>
            </div>

            <h2
              key={selectedIntent.id}
              className="work-headline font-arsenica text-[clamp(2.5rem,5.5vw,5.25rem)] leading-[0.95] tracking-tight text-[#0A0A0B]"
            >
              {selectedIntent.headline}
            </h2>

            {/* Functional Intent Selector (sharp, non-card editorial tabs) */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {INTENTS.map((intent) => {
                const active = selectedIntent.id === intent.id;
                return (
                  <button
                    key={intent.id}
                    type="button"
                    onClick={() => {
                      setSelectedIntent(intent);
                      setEmailCopied(false);
                    }}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-mono tracking-wide border transition-all duration-300 cursor-pointer ${
                      active
                        ? 'bg-[#0A0A0B] text-[#F5F5F0] border-[#0A0A0B]'
                        : 'bg-transparent text-black/70 border-black/15 hover:border-black/50 hover:text-black'
                    }`}
                  >
                    <span className="opacity-50 mr-2">{intent.index}</span>
                    {intent.label}
                  </button>
                );
              })}
            </div>

            {/* Minimal Socials & Direct Mailto */}
            <div className="flex flex-wrap items-center justify-between gap-6 pt-6 border-t border-black/10">
              <div className="flex items-center gap-7">
                {[
                  { label: 'GitHub', href: 'https://github.com/atharvabaodhankar' },
                  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/atharva-baodhankar' },
                ].map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative text-sm font-mono uppercase tracking-[0.15em] text-black/80 hover:text-black transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-1 after:w-full after:h-[1px] after:bg-black after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-300"
                  >
                    {link.label} ↗
                  </a>
                ))}
              </div>

              <a
                href={mailtoHref}
                className="text-xs font-mono uppercase tracking-[0.18em] text-black/55 hover:text-black transition-colors"
              >
                Open mail app ↗
              </a>
            </div>
          </div>

          {/* Right: Grayscale Portrait with Cursor Color Spotlight */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end order-1 lg:order-2">
            <div
              ref={portraitWrapRef}
              data-cursor-hide="true"
              onMouseMove={handlePortraitMove}
              onMouseLeave={handlePortraitLeave}
              className="relative w-full max-w-[380px] aspect-[3/4] overflow-hidden bg-neutral-100 border border-black/10 will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Base Grayscale Layer */}
              <img
                src={workImg}
                alt="Atharva Baodhankar"
                className="w-full h-full object-cover grayscale contrast-115 brightness-95 select-none pointer-events-none"
              />

              {/* Color Reveal Layer following cursor */}
              <img
                ref={colorLayerRef}
                src={workImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-300 pointer-events-none select-none"
                style={{ clipPath: 'circle(125px at 50% 50%)' }}
              />

              {/* Subtle bottom gradient + live status */}
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.2em] text-white/85 pointer-events-none">
               
                
              </div>
            </div>
          </div>
        </div>

        {/* Hero Edge-to-Edge Email with Split-Letter Roll */}
        <div className="mt-16 md:mt-24 pt-10 border-t border-black/10">
          <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-black/45 mb-4">
            Click to copy · {selectedIntent.subject}
          </p>
          <button
            ref={emailRef}
            type="button"
            data-cursor-hide="true"
            onClick={handleCopyEmail}
            onMouseEnter={handleEmailEnter}
            onMouseLeave={handleEmailLeave}
            onMouseMove={handleEmailMove}
            className="group w-full text-left font-arsenica text-[clamp(1.35rem,4.4vw,4.5rem)] leading-none tracking-tight text-[#0A0A0B] cursor-pointer focus:outline-none overflow-hidden py-2"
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
                    className="absolute left-0 top-0 inline-block text-[#0A0A0B]/70 translate-y-[110%] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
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

      {/* Floating Cursor Tooltip for Hero Email */}
      <div
        ref={tooltipRef}
        aria-hidden="true"
        className={`fixed top-0 left-0 z-[99999] px-3 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-[0.18em] pointer-events-none transition-opacity duration-200 ${
          emailHovered || emailCopied ? 'opacity-100' : 'opacity-0'
        } ${
          emailCopied
            ? 'bg-emerald-500 text-white font-semibold'
            : 'bg-[#0A0A0B] text-white'
        }`}
      >
        {emailCopied ? 'Copied ✓' : 'Copy email'}
      </div>
    </section>
  );
};

export default Work;
