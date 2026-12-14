import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import ScrambleTextPlugin from 'gsap/ScrambleTextPlugin';
import useFontsReady from '../hooks/useFontsReady';
import { refreshInOrder } from '../lib/scrollOrder';
import { ArrowUpRight, ShieldCheck, X } from 'lucide-react';
import './Certifications.css';

import cloudPracImg from '../assets/imgs/aws-cloud-practitioner.jpg';
import aiPracImg from '../assets/imgs/aws-ai-practitioner.jpg';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP);

/*
 * Verified Proofs — a credential deck. Desktop pins the section: the real certificates fly in as a
 * deck, a verification scan sweeps each one, a stamp lands, and the card flips to its back
 * (competencies, credential ID) before the next one is dealt forward. Cards carry a holographic
 * foil that follows the pointer. Smaller screens and reduced motion get a readable list with
 * tap-to-flip cards.
 */

const CERTS = [
  {
    id: 'cloud-practitioner',
    code: 'AWS CLF-C02',
    title: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    issueDate: 'Sep 2026',
    expiryDate: 'Sep 2029',
    issued: new Date(2026, 8, 24),
    expires: new Date(2029, 8, 24),
    credentialId: 'c6fb527afe4f47ceb5617fda9e40f2df',
    credlyUrl: 'https://www.credly.com/badges/75af1cbd-0f22-451c-9c2b-ba7c12f70a11/linked_in_profile',
    image: cloudPracImg,
    summary: 'Core AWS infrastructure, multi-tenant security models and cloud economics.',
    competencies: ['Cloud Architecture', 'AWS Core Services', 'Security & Compliance', 'Cloud Economics'],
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
    credlyUrl: 'https://www.credly.com/badges/653ef4ab-08b4-4989-bc11-86636a61288a/linked_in_profile',
    image: aiPracImg,
    summary: 'Generative AI, foundation model evaluation, guardrails and Amazon Bedrock.',
    competencies: ['Generative AI & LLMs', 'Foundation Models', 'Prompt Engineering', 'Amazon Bedrock'],
  },
];

const pad = (n) => String(n).padStart(2, '0');

function validity(issued, expires) {
  const now = Date.now();
  const total = Math.max(expires - issued, 1);
  const elapsed = gsap.utils.clamp(0, total, now - issued);
  const remainingMonths = Math.max(0, Math.round((expires - now) / (1000 * 60 * 60 * 24 * 30.44)));
  const y = Math.floor(remainingMonths / 12);
  const m = remainingMonths % 12;
  const label = remainingMonths <= 0 ? 'Expired' : [y && `${y}y`, m && `${m}m`].filter(Boolean).join(' ') + ' remaining';
  return { ratio: Math.max(0.04, elapsed / total), label };
}

/* Rotating seal text on a circle */
const Stamp = ({ id }) => (
  <svg className="proof-stamp" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <path id={`stamp-${id}`} d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
    </defs>
    <circle cx="60" cy="60" r="57" />
    <circle cx="60" cy="60" r="33" />
    <text>
      <textPath href={`#stamp-${id}`}>VERIFIED · CREDLY · AWS · VERIFIED · CREDLY · AWS ·</textPath>
    </text>
    <path d="M47 61 l9 9 l18 -20" className="proof-stamp-check" />
  </svg>
);

const Card = ({ cert, index, flipped, onFlip }) => (
  <div className="proof-slot">
    <button
      type="button"
      className={`proof-card ${flipped ? 'is-flipped' : ''}`}
      onClick={onFlip}
      aria-label={`${cert.title}: show ${flipped ? 'certificate' : 'details'}`}
      data-cursor="view"
      data-cursor-label="FLIP"
    >
      <span className="proof-face proof-front">
        <img src={cert.image} alt={`${cert.title} certificate`} loading="lazy" />
        <span className="proof-foil" />
        <span className="proof-scan" />
        <Stamp id={cert.id} />
      </span>
      <span className="proof-face proof-back">
        <span className="proof-back-top">
          <span>Credential {pad(index + 1)}</span>
          <span>{cert.code}</span>
        </span>
        <span className="proof-back-title font-arsenica">{cert.title}</span>
        <span className="proof-back-summary">{cert.summary}</span>
        <span className="proof-back-list">
          {cert.competencies.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </span>
        <span className="proof-back-id">
          <span>ID</span>
          {cert.credentialId}
        </span>
      </span>
    </button>
  </div>
);

export default function Certifications() {
  const fontsReady = useFontsReady();
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [flipped, setFlipped] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [open, setOpen] = useState(null);
  const openerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const pinnedRef = useRef(false);

  const toggleFlip = (id) => {
    // In the pinned sequence, scroll drives the flip; clicks open the certificate instead
    if (pinnedRef.current) {
      const cert = CERTS.find((c) => c.id === id);
      openerRef.current = document.activeElement;
      setOpen(cert);
      return;
    }
    setFlipped((f) => ({ ...f, [id]: !f[id] }));
  };

  const copyId = async (cert) => {
    try {
      await navigator.clipboard.writeText(cert.credentialId);
      setCopiedId(cert.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  useGSAP(
    () => {
      // Split and measure text only with the real fonts
      if (!fontsReady) return undefined;
      const section = sectionRef.current;
      const q = gsap.utils.selector(section);
      // The pinned deck and the inline (small-screen) cards are separate sets
      const pick = (scope) => ({
        slots: q(`${scope} .proof-slot`),
        cards: q(`${scope} .proof-card`),
        scans: q(`${scope} .proof-scan`),
        stamps: q(`${scope} .proof-stamp`),
      });
      const panels = q('.proof-panel');
      const ids = q('.proof-panel-id-text');
      const heading = new SplitText(q('.proof-title'), { type: 'words', wordsClass: 'proof-word' });

      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        section.dataset.mode = 'pinned';
        pinnedRef.current = true;
        const { slots, cards, scans, stamps } = pick('.proof-stage-wrap');

        gsap.from(heading.words, {
          yPercent: 115,
          duration: 1,
          stagger: 0.08,
          ease: 'power4.out',
          scrollTrigger: { trigger: section, start: 'top 75%', once: true },
        });

        // Starting pose: both cards far away, tumbling
        gsap.set(slots, { xPercent: -50, yPercent: -50, z: -1400, y: 260, rotationX: 70, rotationZ: (i) => (i ? 24 : -22), autoAlpha: 0 });
        gsap.set(cards, { rotationY: 0 });
        gsap.set(scans, { yPercent: -120, autoAlpha: 0 });
        gsap.set(stamps, { scale: 2.4, rotation: -60, autoAlpha: 0 });
        gsap.set(panels, { autoAlpha: 0, y: 40 });
        ids.forEach((el) => (el.textContent = '································'));

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${window.innerHeight * 4.2}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // 1. The deck arrives: card 2 settles behind card 1
        tl.to(slots[1], { z: -260, x: 70, y: -36, rotationX: 6, rotationY: -18, rotationZ: 7, autoAlpha: 1, duration: 1.1, ease: 'power3.out' }, 0)
          .to(slots[0], { z: 0, x: 0, y: 0, rotationX: 6, rotationY: -16, rotationZ: -3, autoAlpha: 1, duration: 1.1, ease: 'power3.out' }, 0.1);

        const verify = (i, at) => {
          tl.to(panels[i], { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, at)
            .set(scans[i], { autoAlpha: 1 }, at)
            .to(scans[i], { yPercent: 1100, duration: 1, ease: 'power1.inOut' }, at)
            .to(ids[i], { scrambleText: { text: CERTS[i].credentialId, chars: '0123456789abcdef', speed: 0.6 }, duration: 0.9, ease: 'none' }, at + 0.1)
            .set(scans[i], { autoAlpha: 0 }, at + 1)
            .to(stamps[i], { scale: 1, rotation: -14, autoAlpha: 1, duration: 0.35, ease: 'back.out(2.2)' }, at + 1)
            .to(slots[i], { y: 6, duration: 0.1, ease: 'power2.in' }, at + 1.02)
            .to(slots[i], { y: 0, duration: 0.25, ease: 'power2.out' }, at + 1.12);
        };
        const flip = (i, at) => {
          tl.to(cards[i], { rotationY: 180, duration: 0.9, ease: 'power3.inOut' }, at)
            .to(slots[i], { z: 140, duration: 0.45, ease: 'power2.out' }, at)
            .to(slots[i], { z: 0, duration: 0.45, ease: 'power2.in' }, at + 0.45);
        };

        // 2. Credential 01: scan, stamp, flip
        verify(0, 1.3);
        flip(0, 2.9);

        // 3. File card 1 away, deal card 2 forward
        tl.to(slots[0], { x: () => -slots[0].offsetWidth * 0.62, z: -420, y: 40, rotationY: -28, rotationZ: -11, duration: 1, ease: 'power3.inOut' }, 4.1)
          .to(panels[0], { autoAlpha: 0, y: -40, duration: 0.4, ease: 'power2.in' }, 4.1)
          .to(slots[1], { z: 0, x: 0, y: 0, rotationX: 6, rotationY: -16, rotationZ: -3, duration: 1, ease: 'power3.inOut' }, 4.2);

        // 4. Credential 02
        verify(1, 5.2);
        flip(1, 6.8);
        tl.to({}, { duration: 0.6 });

        // Pointer tilt + foil
        const stage = stageRef.current;
        const rx = gsap.quickTo(stage, 'rotationX', { duration: 0.7, ease: 'power3.out' });
        const ry = gsap.quickTo(stage, 'rotationY', { duration: 0.7, ease: 'power3.out' });
        const onMove = (e) => {
          const r = section.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          ry((px - 0.5) * 14);
          rx(-(py - 0.5) * 10);
          section.style.setProperty('--mx', `${px * 100}%`);
          section.style.setProperty('--my', `${py * 100}%`);
        };
        section.addEventListener('mousemove', onMove);

        return () => {
          section.removeEventListener('mousemove', onMove);
          delete section.dataset.mode;
          pinnedRef.current = false;
        };
      });

      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        const { slots, scans, stamps } = pick('.proof-inline');
        gsap.from(heading.words, {
          yPercent: 115,
          duration: 1,
          stagger: 0.08,
          ease: 'power4.out',
          scrollTrigger: { trigger: section, start: 'top 80%', once: true },
        });
        slots.forEach((slot, i) => {
          gsap.set(stamps[i], { scale: 2.4, rotation: -60, autoAlpha: 0 });
          gsap.set(scans[i], { yPercent: -120, autoAlpha: 0 });
          gsap
            .timeline({ scrollTrigger: { trigger: slot, start: 'top 80%', once: true } })
            .from(slot, { y: 120, rotationX: 50, rotationZ: i ? 10 : -10, autoAlpha: 0, duration: 1, ease: 'power3.out' })
            .set(scans[i], { autoAlpha: 1 })
            .to(scans[i], { yPercent: 1100, duration: 1, ease: 'power1.inOut' })
            .set(scans[i], { autoAlpha: 0 })
            .to(stamps[i], { scale: 1, rotation: -14, autoAlpha: 1, duration: 0.4, ease: 'back.out(2.2)' });
        });
      });

      refreshInOrder();

      return () => {
        mm.revert();
        heading.revert();
      };
    },
    { scope: sectionRef, dependencies: [fontsReady], revertOnUpdate: true }
  );

  /* ---------------- Lightbox ---------------- */
  useLayoutEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    window.lenis?.stop?.();
    closeBtnRef.current?.focus({ preventScroll: true });
    gsap.fromTo('.proof-lightbox-inner', { y: 30, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out' });
    gsap.fromTo('.proof-lightbox-backdrop', { opacity: 0 }, { opacity: 1, duration: 0.3 });
    const onKey = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      window.lenis?.start?.();
      openerRef.current?.focus?.({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => () => window.lenis?.start?.(), []);

  return (
    <section id="certifications" ref={sectionRef} className="proof relative w-full bg-white text-[#0A0A0B]">
      <div aria-hidden="true" className="proof-holo-bg" />

      <div className="proof-frame relative max-w-[1600px] mx-auto px-6 md:px-12 lg:px-16">
        <header className="proof-header flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-black/45 mb-5 flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-[#D9381E]" />
              Credly-verified · Amazon Web Services
            </p>
            <h2 className="proof-title font-arsenica text-[clamp(3.2rem,8vw,8.5rem)] leading-[0.86] tracking-tight" data-cursor="text">
              Verified Proofs
            </h2>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/45 md:pb-4">
            {pad(CERTS.length)} credentials · on-chain energy, off-chain proof
          </p>
        </header>

        <div className="proof-body grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-12">
          <div className="proof-panels relative">
            {CERTS.map((cert, i) => {
              const v = validity(cert.issued, cert.expires);
              return (
                <article key={cert.id} className="proof-panel" aria-labelledby={`proof-${cert.id}`}>
                  <div className="flex items-baseline gap-5">
                    <span className="font-['Bodoni_Moda'] italic font-light text-[clamp(3.6rem,5vw,6rem)] leading-none text-black/20">
                      {pad(i + 1)}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-black/50">
                      {cert.code} / {cert.issuer}
                    </span>
                  </div>
                  <h3 id={`proof-${cert.id}`} className="font-arsenica text-[clamp(2.6rem,3.8vw,4.6rem)] leading-[0.95] tracking-tight mt-4" data-cursor="text">
                    {cert.title}
                  </h3>
                  <p className="mt-4 text-[1.6rem] leading-relaxed text-black/60 max-w-md">{cert.summary}</p>

                  <dl className="proof-meta">
                    <div>
                      <dt>Issued</dt>
                      <dd>{cert.issueDate}</dd>
                    </div>
                    <div>
                      <dt>Valid until</dt>
                      <dd>{cert.expiryDate}</dd>
                    </div>
                    <div className="proof-meta-wide">
                      <dt>Validity · {v.label}</dt>
                      <dd className="proof-validity">
                        <span style={{ width: `${Math.round(v.ratio * 100)}%` }} />
                      </dd>
                    </div>
                    <div className="proof-meta-wide">
                      <dt>Credential ID</dt>
                      <dd>
                        <button type="button" className="proof-panel-id" onClick={() => copyId(cert)} data-cursor="copy">
                          <span className="proof-panel-id-text" aria-hidden="true">
                            {cert.credentialId}
                          </span>
                          <span className="sr-only">{cert.credentialId}, copy</span>
                          <span className="proof-copied">{copiedId === cert.id ? 'Copied ✓' : ''}</span>
                        </button>
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <a href={cert.credlyUrl} target="_blank" rel="noopener noreferrer" className="proof-btn proof-btn-solid">
                      Verify on Credly <ArrowUpRight className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      className="proof-btn"
                      onClick={(e) => {
                        openerRef.current = e.currentTarget;
                        setOpen(cert);
                      }}
                    >
                      View certificate
                    </button>
                  </div>

                  {/* Inline card on smaller screens */}
                  <div className="proof-inline">
                    <div className="proof-stage-inline">
                      <Card cert={cert} index={i} flipped={!!flipped[cert.id]} onFlip={() => toggleFlip(cert.id)} />
                    </div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-black/40 mt-3">Tap the card to flip</p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pinned deck (desktop) */}
          <div className="proof-stage-wrap" aria-hidden="true">
            <div ref={stageRef} className="proof-stage">
              {CERTS.map((cert, i) => (
                <Card key={cert.id} cert={cert} index={i} flipped={false} onFlip={() => toggleFlip(cert.id)} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={`${open.title} certificate`} className="proof-lightbox">
          <div className="proof-lightbox-backdrop" onClick={() => setOpen(null)} />
          <div className="proof-lightbox-inner">
            <div className="flex items-center justify-between gap-4 text-white mb-4">
              <div className="min-w-0">
                <p className="font-arsenica text-[2rem] leading-tight truncate">{open.title}</p>
                <p className="font-mono text-[12px] text-white/60 break-all">ID {open.credentialId}</p>
              </div>
              <button
                type="button"
                ref={closeBtnRef}
                onClick={() => setOpen(null)}
                aria-label="Close certificate"
                className="shrink-0 w-11 h-11 border border-white/25 bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img src={open.image} alt={`${open.title} certificate`} className="w-full h-auto border border-white/15" />
            <div className="flex flex-wrap items-center justify-between gap-3 mt-4 font-mono text-[12px] text-white/70">
              <span>
                Issued {open.issueDate} · Valid until {open.expiryDate}
              </span>
              <a href={open.credlyUrl} target="_blank" rel="noopener noreferrer" className="proof-btn proof-btn-light">
                Verify on Credly <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
