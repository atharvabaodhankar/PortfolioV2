import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import { Flip } from 'gsap/all';
import { ArrowUpRight, ShieldCheck, X } from 'lucide-react';
import { scrambleTextOnce } from '../lib/scramble';

import cloudPracImg from '../assets/imgs/aws-cloud-practitioner.jpg';
import aiPracImg from '../assets/imgs/aws-ai-practitioner.jpg';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP);

// ============================================================================
// Tuning Constants
// ============================================================================
const PREVIEW_LAG = 0.35; // Inertial cursor lag (seconds)
const PREVIEW_ROTATE_MAX = 8; // Max ±deg tilt from cursor velocity
const DIM_OPACITY = 0.25;
const SCRAMBLE_DURATION = 0.75;

/* ------------------------------------------------------------------ */
/* Data — Add new certificates here; layout scales automatically      */
/* ------------------------------------------------------------------ */
const certificationsData = [
  {
    id: 'cloud-practitioner',
    code: 'AWS CLF-C02',
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    issueDate: 'Sep 2026',
    expiryDate: 'Sep 2029',
    issued: new Date(2026, 8, 1),
    expires: new Date(2029, 8, 1),
    credentialId: 'c6fb527afe4f47ceb5617fda9e40f2df',
    credlyUrl:
      'https://www.credly.com/badges/75af1cbd-0f22-451c-9c2b-ba7c12f70a11/linked_in_profile',
    image: cloudPracImg,
    summary:
      'Core AWS infrastructure, multi-tenant security models, and cloud economics.',
    competencies: 'Cloud Architecture / AWS Core / Security & Compliance / Cloud Economics',
  },
  {
    id: 'ai-practitioner',
    code: 'AWS AIF-C01',
    title: 'AWS Certified AI Practitioner',
    issuer: 'Amazon Web Services',
    issueDate: 'Aug 2026',
    expiryDate: 'Aug 2029',
    issued: new Date(2026, 7, 1),
    expires: new Date(2029, 7, 1),
    credentialId: '2cd8c2becfb045fea5200e98794bca75',
    credlyUrl:
      'https://www.credly.com/badges/653ef4ab-08b4-4989-bc11-86636a61288a/linked_in_profile',
    image: aiPracImg,
    summary:
      'Generative AI, foundation model evaluation, guardrails, and Amazon Bedrock.',
    competencies: 'Generative AI & LLMs / Foundation Models / Prompt Engineering / Bedrock',
  },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const REDUCED = '(prefers-reduced-motion: reduce)';
const isStill = () => typeof window !== 'undefined' && window.matchMedia(REDUCED).matches;

function computeValidity(issued, expires) {
  const now = new Date();
  const totalMs = Math.max(expires.getTime() - issued.getTime(), 1);
  const elapsedMs = Math.max(0, Math.min(totalMs, now.getTime() - issued.getTime()));
  const elapsedRatio = Math.max(0.08, elapsedMs / totalMs);

  const remMs = Math.max(0, expires.getTime() - now.getTime());
  const totalMonths = Math.round(remMs / (1000 * 60 * 60 * 24 * 30.44));
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  let remainingLabel = 'Expired';
  if (remMs > 0) {
    if (years > 0 && months > 0) remainingLabel = `${years}y ${months}m remaining`;
    else if (years > 0) remainingLabel = `${years}y remaining`;
    else remainingLabel = `${Math.max(1, months)}m remaining`;
  }

  return { elapsedRatio, remainingLabel };
}

/* ------------------------------------------------------------------ */
/* Main Section                                                        */
/* ------------------------------------------------------------------ */
export default function Certifications() {
  const sectionRef = useRef(null);
  const headRef = useRef(null);
  const previewRef = useRef(null);
  const idRefs = useRef({});
  const decodedOnceRef = useRef(new Set());

  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Inertial quickTo setters for floating credential preview
  const previewXTo = useRef(null);
  const previewYTo = useRef(null);
  const previewRotTo = useRef(null);
  const lastClientX = useRef(0);

  // Flip Lightbox state & refs
  const [open, setOpen] = useState(null);
  const sources = useRef({});
  const openerRef = useRef(null);
  const backdropRef = useRef(null);
  const ghostRef = useRef(null);
  const closeBtnRef = useRef(null);
  const closing = useRef(false);

  const registerSource = (id, el) => {
    sources.current[id] = el;
  };

  useGSAP(
    () => {
      if (isStill()) return;

      const split = new SplitText(headRef.current, {
        type: 'lines',
        linesClass: 'overflow-hidden',
      });

      gsap.from(split.lines, {
        yPercent: 110,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
          invalidateOnRefresh: true,
        },
      });

      gsap.from('.cert-row', {
        y: 22,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.cert-list',
          start: 'top 85%',
          once: true,
          invalidateOnRefresh: true,
        },
      });

      if (previewRef.current) {
        gsap.set(previewRef.current, {
          xPercent: -50,
          yPercent: -50,
          scale: 0.85,
          opacity: 0,
          force3D: true,
        });
        previewXTo.current = gsap.quickTo(previewRef.current, 'x', {
          duration: PREVIEW_LAG,
          ease: 'power3.out',
        });
        previewYTo.current = gsap.quickTo(previewRef.current, 'y', {
          duration: PREVIEW_LAG,
          ease: 'power3.out',
        });
        previewRotTo.current = gsap.quickTo(previewRef.current, 'rotation', {
          duration: 0.45,
          ease: 'power3.out',
        });
      }

      return () => split.revert();
    },
    { scope: sectionRef }
  );

  // Show/hide floating preview smoothly on hover
  useEffect(() => {
    if (isStill() || !previewRef.current) return;
    if (hoveredIdx !== null) {
      gsap.to(previewRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.35,
        ease: 'power3.out',
        overwrite: 'auto',
      });

      const cert = certificationsData[hoveredIdx];
      const idEl = cert && idRefs.current[cert.id];
      if (cert && idEl && !decodedOnceRef.current.has(cert.id)) {
        decodedOnceRef.current.add(cert.id);
        scrambleTextOnce(idEl, cert.credentialId, { duration: SCRAMBLE_DURATION });
      }
    } else {
      gsap.to(previewRef.current, {
        opacity: 0,
        scale: 0.85,
        duration: 0.25,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    }
  }, [hoveredIdx]);

  const handleListMouseMove = (e) => {
    if (isStill() || !previewXTo.current) return;
    const dx = e.clientX - lastClientX.current;
    lastClientX.current = e.clientX;
    const rot = gsap.utils.clamp(-PREVIEW_ROTATE_MAX, PREVIEW_ROTATE_MAX, dx * 0.35);

    previewXTo.current(e.clientX);
    previewYTo.current(e.clientY);
    previewRotTo.current(rot);
  };

  const handleCopyId = async (e, cert) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(cert.credentialId);
      setCopiedId(cert.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  /* ---------------- Lightbox (Clean & Reliable) ---------------- */
  const openLightbox = (cert, opener) => {
    openerRef.current = opener;
    setHoveredIdx(null);
    setOpen(cert);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const ghost = ghostRef.current;
    if (!ghost) return;

    document.body.style.overflow = 'hidden';
    window.lenis?.stop?.();
    closeBtnRef.current?.focus({ preventScroll: true });

    if (isStill()) {
      gsap.set([backdropRef.current, ghost, ...gsap.utils.toArray('.lb-chrome')], { opacity: 1, scale: 1, y: 0 });
      return;
    }

    gsap
      .timeline()
      .to(backdropRef.current, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 0)
      .fromTo(
        ghost,
        { opacity: 0, scale: 0.9, y: 24 },
        { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'expo.out' },
        0.05
      )
      .fromTo(
        '.lb-chrome',
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' },
        0.18
      );
  }, [open]);

  const closeLightbox = () => {
    if (!open || closing.current) return;
    closing.current = true;
    const ghost = ghostRef.current;

    const finish = () => {
      document.body.style.overflow = '';
      window.lenis?.start?.();
      closing.current = false;
      setOpen(null);
      openerRef.current?.focus({ preventScroll: true });
    };

    if (isStill() || !ghost) return finish();

    gsap
      .timeline({ onComplete: finish })
      .to('.lb-chrome', { opacity: 0, duration: 0.2 }, 0)
      .to(ghost, { opacity: 0, scale: 0.92, y: 16, duration: 0.3, ease: 'power2.in' }, 0)
      .to(backdropRef.current, { opacity: 0, duration: 0.3 }, 0.1);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(
    () => () => {
      document.body.style.overflow = '';
      window.lenis?.start?.();
    },
    []
  );

  const frameW = 'w-[min(92vw,calc(66vh*4/3))]';

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className="relative isolate w-full bg-white text-[#0A0A0B] px-6 md:px-12 lg:px-20 py-24 md:py-32 font-sans overflow-hidden"
    >
      {/* Film Grain Overlay (scoped to this section) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.025] z-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='certGrain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23certGrain)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-20">
          <h2
            ref={headRef}
            data-cursor="text"
            className="font-arsenica text-[clamp(3rem,7.5vw,7rem)] leading-[0.88] tracking-tighter text-[#0A0A0B]"
          >
            Verified Proofs
          </h2>
          <p className="text-xs font-mono uppercase tracking-[0.22em] text-black/45">
            Credly Registry · Hover to preview · Click to inspect
          </p>
        </div>

        {/* Clean Editorial Index Rows */}
        <div
          className="cert-list border-b border-black/15"
          onMouseMove={handleListMouseMove}
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {certificationsData.map((cert, idx) => {
            const isHovered = hoveredIdx === idx;
            const isDimmed = hoveredIdx !== null && !isHovered;
            const indexLabel = String(idx + 1).padStart(2, '0');
            const { elapsedRatio, remainingLabel } = computeValidity(cert.issued, cert.expires);

            return (
              <div
                key={cert.id}
                onMouseEnter={(e) => {
                  lastClientX.current = e.clientX;
                  previewXTo.current?.(e.clientX);
                  previewYTo.current?.(e.clientY);
                  setHoveredIdx(idx);
                }}
                onClick={() => openLightbox(cert, sources.current[cert.id])}
                data-cursor="view"
                className={`cert-row group relative border-t border-black/15 py-8 md:py-12 cursor-pointer transition-opacity duration-300 ${
                  isDimmed ? 'opacity-25' : 'opacity-100'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Left: Index + Code + Title */}
                  <div className="flex items-baseline gap-5 md:gap-8 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3">
                    <span
                      className="text-3xl md:text-5xl italic font-light text-black/25 tabular-nums leading-none"
                      style={{ fontFamily: "'Bodoni Moda', serif" }}
                    >
                      {indexLabel}
                    </span>
                    <div>
                      <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.2em] text-black/45 mb-2">
                        <span>{cert.code}</span>
                        <span>/</span>
                        <span>{cert.issuer}</span>
                      </div>
                      <h3
                        data-cursor="text"
                        className="font-arsenica text-[clamp(1.8rem,3.8vw,3.6rem)] leading-[0.96] tracking-tight text-[#0A0A0B]"
                      >
                        {cert.title}
                      </h3>
                    </div>
                  </div>

                  {/* Right: Validity, Credential ID, Verify Link */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 lg:text-right shrink-0">
                    <div className="w-48 space-y-1.5">
                      <div className="flex justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-black/50">
                        <span>{cert.expiryDate}</span>
                        <span>{remainingLabel}</span>
                      </div>
                      <div className="w-full h-[1px] bg-black/10 overflow-hidden">
                        <div
                          className="h-full bg-[#0A0A0B]"
                          style={{ width: `${Math.round(elapsedRatio * 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-5">
                      <button
                        type="button"
                        data-cursor="copy"
                        onClick={(e) => handleCopyId(e, cert)}
                        className="text-[11px] font-mono text-black/55 hover:text-black transition-colors cursor-pointer"
                      >
                        {copiedId === cert.id ? (
                          'Copied ✓'
                        ) : (
                          <>
                            <span
                              ref={(el) => {
                                idRefs.current[cert.id] = el;
                              }}
                              aria-hidden="true"
                            >
                              {cert.credentialId.slice(0, 12)}…
                            </span>
                            <span className="sr-only">{cert.credentialId}</span>
                          </>
                        )}
                      </button>

                      <a
                        href={cert.credlyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="ferro-btn relative text-xs font-mono uppercase tracking-[0.18em] text-[#0A0A0B] after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:w-full after:h-[1px] after:bg-[#0A0A0B] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-300"
                      >
                        Verify ↗
                      </a>
                    </div>
                  </div>
                </div>

                {/* Mobile/Touch Inline Thumbnail (also serves as Flip source on mobile) */}
                <div
                  ref={(el) => {
                    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                      registerSource(cert.id, el);
                    }
                  }}
                  className="mt-5 lg:hidden aspect-[4/3] w-full max-w-sm overflow-hidden bg-neutral-100"
                >
                  <img
                    src={cert.image}
                    alt={cert.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Desktop Inertial Floating Credential Preview */}
      <div
        ref={previewRef}
        aria-hidden="true"
        data-cursor-hide="true"
        className="hidden lg:block fixed top-0 left-0 z-40 w-[340px] xl:w-[400px] aspect-[4/3] pointer-events-none overflow-hidden shadow-2xl bg-neutral-900 will-change-transform"
      >
        {certificationsData.map((cert, idx) => (
          <div
            key={cert.id}
            ref={(el) => {
              if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
                registerSource(cert.id, el);
              }
            }}
            className={`absolute inset-0 w-full h-full transition-opacity duration-300 ease-out ${
              hoveredIdx === idx ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={cert.image}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>

      {/* Lightbox: Certificate Morphs via GSAP Flip */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${open.title} certificate`}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 p-4 sm:p-8"
        >
          <div
            ref={backdropRef}
            onClick={closeLightbox}
            className="absolute inset-0 bg-black/85 backdrop-blur-md opacity-0"
          />

          <div
            className={`lb-chrome relative z-10 flex ${frameW} items-center justify-between gap-4 text-white opacity-0`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-400" />
              <div className="min-w-0">
                <h4 className="font-arsenica text-base sm:text-lg font-bold leading-tight truncate">
                  {open.title}
                </h4>
                <span className="text-xs font-mono text-white/60 break-all">
                  ID: {open.credentialId}
                </span>
              </div>
            </div>
            <button
              type="button"
              ref={closeBtnRef}
              onClick={closeLightbox}
              aria-label="Close certificate"
              className="ferro-btn shrink-0 w-10 h-10 border border-white/20 bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            ref={ghostRef}
            className={`relative z-10 aspect-[4/3] ${frameW} overflow-hidden bg-black border border-white/20 shadow-2xl`}
          >
            <img src={open.image} alt={open.title} className="w-full h-full object-contain" />
          </div>

          <div
            className={`lb-chrome relative z-10 flex ${frameW} flex-wrap items-center justify-between gap-3 text-xs font-mono text-white/70 opacity-0`}
          >
            <span>
              Issued {open.issueDate} · Expires {open.expiryDate}
            </span>
            <a
              href={open.credlyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ferro-btn inline-flex items-center gap-1.5 px-4 py-2 bg-white text-black text-xs font-mono uppercase tracking-wider hover:bg-gray-200 transition-colors"
            >
              Verify on Credly
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
