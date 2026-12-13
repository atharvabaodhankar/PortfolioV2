import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import DrawSVGPlugin from 'gsap/DrawSVGPlugin';
import { formatProofOfWorkHash } from '../lib/scramble';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP);

// ============================================================================
// Tuning Constants
// ============================================================================
const SCROLL_LENGTH_DESKTOP = '+=520%';
const SCROLL_LENGTH_MOBILE = '+=340%';
const SCRUB_SMOOTH = 1.0;

// Real SHA-256 mined blocks (verifiable via `printf '<preimage>' | shasum -a 256`)
const BLOCK_0_NONCE = 26447;
const BLOCK_0_PREIMAGE = `0|Diploma in Computer Technology|2022-2025|93.20|${BLOCK_0_NONCE}`;
const BLOCK_0_HASH = '0000e7f530013e18ecfc4baa0b360a491714820afe2a9f90c1393fa632fddc82';
const BLOCK_0_ZEROS = 4;

const BLOCK_1_NONCE = 2613519;
const BLOCK_1_PREIMAGE = `1|B.Tech Computer Engineering|2025-2028|${BLOCK_0_HASH}|${BLOCK_1_NONCE}`;
const BLOCK_1_HASH = '00000ffa505d2de19264526485cddfa89fbdb1555c46b9c936db50efaae15b80';
const BLOCK_1_ZEROS = 5;

const GENESIS_PREV_HASH = '0000000000000000';
const ACCENT_COLOR = '#D9381E'; // Vermilion editorial signal
const CAMERA_PAN_EASE = 'power3.inOut';
const VELOCITY_SKEW_MAX = 4; // ±deg on heading only

const Education = () => {
  const containerRef = useRef(null);
  const heroHeadingRef = useRef(null);
  const exitWipeRef = useRef(null);
  const chainTrackRef = useRef(null);
  const cornerReadoutRef = useRef(null);
  const progressBarRef = useRef(null);

  // Block 0 refs
  const b0WrapRef = useRef(null);
  const b0OutlineRef = useRef(null);
  const b0TimeRef = useRef(null);
  const b0PrevRef = useRef(null);
  const b0HashRef = useRef(null);
  const b0NonceRef = useRef(null);
  const b0ScoreRef = useRef(null);

  // Chain weld & flying hash clone refs
  const weldPathRef = useRef(null);
  const weldRingRef = useRef(null);
  const flyingHashRef = useRef(null);

  // Block 1 refs
  const b1WrapRef = useRef(null);
  const b1OutlineRef = useRef(null);
  const b1TimeRef = useRef(null);
  const b1PrevRef = useRef(null);
  const b1HashRef = useRef(null);
  const b1NonceRef = useRef(null);
  const bodoniUnderlineRef = useRef(null);

  // Block 2 (Pending)
  const b2WrapRef = useRef(null);

  const [copiedBlock, setCopiedBlock] = useState(null);

  const handleCopyPreimage = async (blockId, preimage) => {
    try {
      await navigator.clipboard.writeText(`printf '${preimage}' | shasum -a 256`);
      setCopiedBlock(blockId);
      setTimeout(() => setCopiedBlock(null), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // ----------------------------------------------------------------------
      // 1. Reduced Motion Fallback (No pin, no scramble, all blocks readable)
      // ----------------------------------------------------------------------
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(exitWipeRef.current, { clipPath: 'inset(100% 0% 0% 0%)' });
        gsap.set([b0WrapRef.current, b1WrapRef.current, b2WrapRef.current], {
          opacity: 1,
          scale: 1,
          x: 0,
          y: 0,
        });
        gsap.set(heroHeadingRef.current, { scale: 1, y: 0, opacity: 1 });
        if (b0TimeRef.current) b0TimeRef.current.textContent = '2022 — 2025';
        if (b0PrevRef.current) b0PrevRef.current.textContent = GENESIS_PREV_HASH;
        if (b0HashRef.current) b0HashRef.current.textContent = BLOCK_0_HASH;
        if (b0NonceRef.current) b0NonceRef.current.textContent = BLOCK_0_NONCE.toLocaleString('en-US');
        if (b0ScoreRef.current) b0ScoreRef.current.textContent = '93.20%';

        if (b1TimeRef.current) b1TimeRef.current.textContent = '2025 — 2028';
        if (b1PrevRef.current) b1PrevRef.current.textContent = BLOCK_0_HASH;
        if (b1HashRef.current) b1HashRef.current.textContent = BLOCK_1_HASH;
        if (b1NonceRef.current) b1NonceRef.current.textContent = BLOCK_1_NONCE.toLocaleString('en-US');
        if (cornerReadoutRef.current) cornerReadoutRef.current.textContent = 'BLOCK 01 / 01';
      });

      // ----------------------------------------------------------------------
      // 2. Desktop & Mobile Pinned Scrubbed Ledger
      // ----------------------------------------------------------------------
      const setupChain = (isDesktop) => {
        const splitHero = new SplitText(heroHeadingRef.current, {
          type: 'lines,chars',
          linesClass: 'overflow-hidden',
        });
        const splitB0Title = new SplitText('.b0-title', {
          type: 'lines',
          linesClass: 'overflow-hidden',
        });
        const splitB1Title = new SplitText('.b1-title', {
          type: 'lines',
          linesClass: 'overflow-hidden',
        });

        // Velocity skew applied ONLY to the heading (never the blocks/hashes)
        const skewTo = gsap.quickTo(heroHeadingRef.current, 'skewY', {
          duration: 0.35,
          ease: 'power3.out',
        });

        // Initial states
        gsap.set(splitHero.chars, { yPercent: 115, opacity: 0, force3D: true });
        gsap.set(heroHeadingRef.current, {
          scale: 1,
          x: 0,
          y: 0,
          transformOrigin: 'top left',
          force3D: true,
        });
        gsap.set(exitWipeRef.current, { clipPath: 'inset(100% 0% 0% 0%)', force3D: true });
        gsap.set(progressBarRef.current, { scaleY: 0, transformOrigin: 'top center' });

        gsap.set([b0WrapRef.current, b1WrapRef.current, b2WrapRef.current], {
          opacity: 0,
          scale: 0.97,
          force3D: true,
        });
        if (b0OutlineRef.current) gsap.set(b0OutlineRef.current, { drawSVG: '0%' });
        if (b1OutlineRef.current) gsap.set(b1OutlineRef.current, { drawSVG: '0%' });
        if (weldPathRef.current) gsap.set(weldPathRef.current, { drawSVG: '0%' });
        if (bodoniUnderlineRef.current) gsap.set(bodoniUnderlineRef.current, { drawSVG: '0%' });
        gsap.set(weldRingRef.current, { scale: 0, opacity: 0 });
        gsap.set(flyingHashRef.current, { opacity: 0, x: 0, y: 0, scale: 1, force3D: true });

        gsap.set(splitB0Title.lines, { yPercent: 110, opacity: 0 });
        gsap.set('.b0-payload', { y: 14, opacity: 0 });
        gsap.set(splitB1Title.lines, { yPercent: 110, opacity: 0 });
        gsap.set('.b1-payload', { y: 14, opacity: 0 });

        const b0Mine = { p: 0, year: 2022, nonce: 0, score: 0 };
        const b1Mine = { p: 0, year: 2025, nonce: 0 };
        const handoffState = { p: 0 };
        let b2PulseTween = null;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: isDesktop ? SCROLL_LENGTH_DESKTOP : SCROLL_LENGTH_MOBILE,
            pin: true,
            pinSpacing: true,
            scrub: SCRUB_SMOOTH,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              const vSkew = gsap.utils.clamp(
                -VELOCITY_SKEW_MAX,
                VELOCITY_SKEW_MAX,
                self.getVelocity() / 360
              );
              skewTo(vSkew);

              if (cornerReadoutRef.current) {
                cornerReadoutRef.current.textContent = p < 0.54 ? 'BLOCK 00 / 01' : 'BLOCK 01 / 01';
              }
            },
            onScrubComplete: () => skewTo(0),
          },
        });

        tl.to(progressBarRef.current, { scaleY: 1, duration: 10, ease: 'none' }, 0);

        // 1. Entry: Giant "Academic Journey" rises, then docks cleanly to top-left
        tl.to(
          splitHero.chars,
          { yPercent: 0, opacity: 1, stagger: 0.02, duration: 0.75, ease: 'power3.out' },
          0
        ).to(
          heroHeadingRef.current,
          {
            scale: isDesktop ? 0.16 : 0.22,
            y: isDesktop ? '-20vh' : '-34svh',
            duration: 0.9,
            ease: CAMERA_PAN_EASE,
          },
          0.85
        );

        // 2. Genesis Block 0 outline draws
        tl.to(b0WrapRef.current, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, 1.5);
        if (b0OutlineRef.current) {
          tl.to(b0OutlineRef.current, { drawSVG: '100%', duration: 0.8, ease: 'power2.inOut' }, 1.5);
        }

        // 3. Mining Block 0 (fully reversible on scrub-back)
        tl.to(
          b0Mine,
          {
            p: 1,
            year: 2025,
            nonce: BLOCK_0_NONCE,
            duration: 1.9,
            ease: 'none',
            onUpdate: () => {
              if (b0PrevRef.current) {
                b0PrevRef.current.textContent = b0Mine.p > 0.02 ? GENESIS_PREV_HASH : '----------------';
              }
              if (b0HashRef.current) {
                b0HashRef.current.textContent =
                  b0Mine.p > 0.02
                    ? formatProofOfWorkHash(b0Mine.p, BLOCK_0_HASH, BLOCK_0_ZEROS)
                    : '----------------';
              }
              if (b0NonceRef.current) {
                b0NonceRef.current.textContent = Math.round(b0Mine.nonce).toLocaleString('en-US');
              }
              if (b0TimeRef.current) {
                b0TimeRef.current.textContent = `2022 — ${Math.round(b0Mine.year)}`;
              }
            },
          },
          2.1
        )
          // Physical 2px settle beat at lock
          .to(b0WrapRef.current, { y: 2, duration: 0.12, ease: 'power2.in' }, 4.0)
          .to(b0WrapRef.current, { y: 0, duration: 0.22, ease: 'power2.out' }, 4.12)
          // Payload reveal + 93.20% count-up
          .to(
            splitB0Title.lines,
            { yPercent: 0, opacity: 1, stagger: 0.1, duration: 0.55, ease: 'power3.out' },
            4.1
          )
          .to('.b0-payload', { y: 0, opacity: 1, stagger: 0.08, duration: 0.45 }, 4.2)
          .to(
            b0Mine,
            {
              score: 93.2,
              duration: 0.8,
              ease: 'power2.out',
              onUpdate: () => {
                if (b0ScoreRef.current) {
                  b0ScoreRef.current.textContent = `${b0Mine.score.toFixed(2)}%`;
                }
              },
            },
            4.2
          );

        // 4. Camera Pan FIRST (measured from real element offsets so it's exact at any viewport)
        tl.to(
          chainTrackRef.current,
          {
            x: () =>
              isDesktop && b0WrapRef.current && b1WrapRef.current
                ? -(b1WrapRef.current.offsetLeft - b0WrapRef.current.offsetLeft)
                : 0,
            y: () =>
              !isDesktop && b0WrapRef.current && b1WrapRef.current
                ? -(b1WrapRef.current.offsetTop - b0WrapRef.current.offsetTop)
                : 0,
            duration: 1.0,
            ease: CAMERA_PAN_EASE,
          },
          5.0
        )
          .to(b0WrapRef.current, { scale: 0.92, opacity: 0.4, duration: 0.8 }, 5.1)
          .to(b1WrapRef.current, { opacity: 1, scale: 1, duration: 0.5 }, 5.1);

        if (b1OutlineRef.current) {
          tl.to(b1OutlineRef.current, { drawSVG: '100%', duration: 0.7, ease: 'power2.inOut' }, 5.2);
        }

        // 5. Chain Weld & Measured Hash Hand-off (after pan settles so coordinates are exact)
        if (weldPathRef.current) {
          tl.to(weldPathRef.current, { drawSVG: '100%', duration: 0.55, ease: 'power2.inOut' }, 5.4);
        }
        tl.to(weldRingRef.current, { scale: 1.15, opacity: 1, duration: 0.25, ease: 'power2.out' }, 5.85)
          .to(weldRingRef.current, { scale: 1, duration: 0.2, ease: 'power2.inOut' }, 6.1)
          .to(flyingHashRef.current, { opacity: 1, duration: 0.1 }, 5.95)
          .to(
            flyingHashRef.current,
            {
              x: () => {
                if (!b0HashRef.current || !b1PrevRef.current) return 0;
                const a = b0HashRef.current.getBoundingClientRect();
                const b = b1PrevRef.current.getBoundingClientRect();
                return b.left - a.left;
              },
              y: () => {
                if (!b0HashRef.current || !b1PrevRef.current) return 0;
                const a = b0HashRef.current.getBoundingClientRect();
                const b = b1PrevRef.current.getBoundingClientRect();
                return b.top - a.top;
              },
              duration: 0.6,
              ease: CAMERA_PAN_EASE,
            },
            6.05
          )
          .to(flyingHashRef.current, { opacity: 0, duration: 0.12 }, 6.62)
          .to(
            handoffState,
            {
              p: 1,
              duration: 0.05,
              onUpdate: () => {
                if (b1PrevRef.current) {
                  b1PrevRef.current.textContent =
                    handoffState.p > 0.5 ? BLOCK_0_HASH : '----------------';
                }
              },
            },
            6.6
          );

        // 6. Mining Block 1 (5 leading zeros, reversible)
        tl.to(
          b1Mine,
          {
            p: 1,
            year: 2028,
            nonce: BLOCK_1_NONCE,
            duration: 1.8,
            ease: 'none',
            onUpdate: () => {
              if (b1HashRef.current) {
                b1HashRef.current.textContent =
                  b1Mine.p > 0.02
                    ? formatProofOfWorkHash(b1Mine.p, BLOCK_1_HASH, BLOCK_1_ZEROS)
                    : '----------------';
              }
              if (b1NonceRef.current) {
                b1NonceRef.current.textContent = Math.round(b1Mine.nonce).toLocaleString('en-US');
              }
              if (b1TimeRef.current) {
                b1TimeRef.current.textContent = `2025 — ${Math.round(b1Mine.year)}`;
              }
            },
          },
          6.7
        )
          .to(b1WrapRef.current, { y: 2, duration: 0.12, ease: 'power2.in' }, 8.5)
          .to(b1WrapRef.current, { y: 0, duration: 0.22, ease: 'power2.out' }, 8.62)
          .to(
            splitB1Title.lines,
            { yPercent: 0, opacity: 1, stagger: 0.1, duration: 0.55, ease: 'power3.out' },
            8.55
          )
          .to('.b1-payload', { y: 0, opacity: 1, stagger: 0.08, duration: 0.45 }, 8.65);

        if (bodoniUnderlineRef.current) {
          tl.to(bodoniUnderlineRef.current, { drawSVG: '100%', duration: 0.55, ease: 'power2.out' }, 8.8);
        }

        // 7. Pending Block 002 appears only after Block 1 confirms, then pulses via GSAP
        tl.to(
          b2WrapRef.current,
          {
            opacity: 0.6,
            scale: 1,
            duration: 0.5,
            ease: 'power2.out',
            onComplete: () => {
              b2PulseTween?.kill();
              b2PulseTween = gsap.to(b2WrapRef.current, {
                opacity: 0.35,
                duration: 1.2,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
              });
            },
            onReverseComplete: () => {
              b2PulseTween?.kill();
              b2PulseTween = null;
            },
          },
          8.75
        );

        // 8. Clean white exit wipe -> hands off to Skills
        tl.to(
          exitWipeRef.current,
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: CAMERA_PAN_EASE },
          9.2
        );

        return () => {
          b2PulseTween?.kill();
          splitHero.revert();
          splitB0Title.revert();
          splitB1Title.revert();
        };
      };

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () =>
        setupChain(true)
      );
      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () =>
        setupChain(false)
      );

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <section
      id="education"
      ref={containerRef}
      className="relative w-full min-h-[100svh] h-[100svh] bg-[#F7F6F2] text-[#0A0A0B] overflow-hidden font-sans select-none"
    >
      {/* Film Grain Overlay (scoped to this section) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03] z-10"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='chainGrain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23chainGrain)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Main Stage */}
      <div className="relative z-20 max-w-[1600px] mx-auto h-full px-5 sm:px-8 md:px-12 lg:px-16 flex flex-col justify-center">
        {/* Entry Hero Heading -> Docks to top-left (only element that skews on velocity) */}
        <h2
          ref={heroHeadingRef}
          data-cursor="text"
          className="font-arsenica leading-[0.88] tracking-tighter text-[#0A0A0B] will-change-transform z-30"
          style={{ fontSize: 'clamp(2.8rem, 14vw, 14rem)' }}
        >
          Academic
          <br />
          Journey
        </h2>

        {/* Horizontal (Desktop) / Vertical (Mobile) Blockchain Track */}
        <div
          ref={chainTrackRef}
          className="relative lg:absolute lg:inset-x-16 lg:top-1/2 lg:-translate-y-1/2 mt-6 lg:mt-0 flex flex-col lg:flex-row items-stretch lg:items-center gap-4 lg:gap-8 will-change-transform"
        >
          {/* BLOCK 0 — Diploma */}
          <article
            ref={b0WrapRef}
            className="relative w-full lg:w-[46vw] max-w-[620px] shrink-0 p-5 sm:p-7 md:p-8 bg-white/85 text-[#0A0A0B] will-change-transform"
          >
            {/* Valid SVG Block Outline (non-scaling-stroke) */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
            >
              <rect
                ref={b0OutlineRef}
                x="0"
                y="0"
                width="100%"
                height="100%"
                fill="none"
                stroke="rgba(10,10,11,0.22)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Huge Outlined Block Number Watermark */}
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute right-4 top-2 italic font-light leading-none text-transparent"
              style={{
                fontFamily: "'Bodoni Moda', serif",
                fontSize: 'clamp(4.5rem, 9vw, 8.5rem)',
                WebkitTextStroke: '1px rgba(10, 10, 11, 0.08)',
              }}
            >
              000
            </span>

            {/* Quiet Metadata Header */}
            <div className="relative z-10 flex items-center justify-between gap-3 text-[11px] font-mono text-black/50 border-b border-black/10 pb-3 mb-4">
              <span>Block 000 · Phase I</span>
              <span ref={b0TimeRef} className="tabular-nums">2022 — 2022</span>
            </div>

            {/* Primary Story: Title + 93.20% */}
            <div className="relative z-10 space-y-2.5 mb-5">
              <h3
                data-cursor="text"
                className="b0-title font-arsenica text-[clamp(1.65rem,3vw,2.75rem)] leading-[0.98] text-[#0A0A0B]"
              >
                Diploma in Computer Technology
              </h3>
              <p className="b0-payload text-sm text-black/65 font-light">
                Solapur Education Society’s Polytechnic, Solapur
              </p>
              <div className="b0-payload pt-2 flex items-baseline justify-between">
                <span className="text-xs font-mono text-black/50">Grade Distinction</span>
                <span
                  ref={b0ScoreRef}
                  data-cursor="text"
                  className="text-[clamp(2.25rem,4vw,3.75rem)] italic font-light tabular-nums leading-none"
                  style={{ fontFamily: "'Bodoni Moda', serif", color: ACCENT_COLOR }}
                >
                  0.00%
                </span>
                <span className="sr-only">93.20%</span>
              </div>
            </div>

            {/* Quiet Ledger Fields + Verify Action */}
            <div className="relative z-10 space-y-1 text-[11px] font-mono text-black/50 border-t border-black/10 pt-3">
              <div className="flex justify-between gap-4">
                <span className="text-black/35 shrink-0">prev</span>
                <span ref={b0PrevRef} className="truncate">----------------</span>
              </div>
              <div className="relative flex justify-between gap-4">
                <span className="text-black/35 shrink-0">hash</span>
                <span ref={b0HashRef} className="truncate text-[#0A0A0B] tabular-nums" aria-hidden="true">
                  ----------------
                </span>
                <span className="sr-only">{BLOCK_0_HASH}</span>
                {/* Flying hash clone */}
                <span
                  ref={flyingHashRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-0 text-[11px] font-mono truncate max-w-[260px] will-change-transform"
                  style={{ color: ACCENT_COLOR }}
                >
                  {BLOCK_0_HASH}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 pt-1">
                <span>
                  nonce <span ref={b0NonceRef} className="tabular-nums text-[#0A0A0B]">0</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyPreimage('b0', BLOCK_0_PREIMAGE)}
                  className="ferro-btn text-[11px] font-mono underline underline-offset-4 hover:opacity-70 cursor-pointer"
                  style={{ color: ACCENT_COLOR }}
                >
                  {copiedBlock === 'b0' ? 'Copied shasum cmd ✓' : 'Verify SHA-256 ↗'}
                </button>
              </div>
            </div>
          </article>

          {/* CHAIN WELD CONNECTOR (Block 0 -> Block 1) */}
          <div
            aria-hidden="true"
            data-cursor-hide="true"
            className="relative flex items-center justify-center w-10 h-10 lg:w-16 lg:h-10 shrink-0 self-center"
          >
            <svg viewBox="0 0 64 24" className="w-full h-6 overflow-visible rotate-90 lg:rotate-0" fill="none">
              <path
                ref={weldPathRef}
                d="M 0 12 L 64 12"
                stroke={ACCENT_COLOR}
                strokeWidth="2.5"
              />
            </svg>
            <span
              ref={weldRingRef}
              className="absolute w-3.5 h-3.5 rounded-full border-2 bg-[#F7F6F2]"
              style={{ borderColor: ACCENT_COLOR }}
            />
          </div>

          {/* BLOCK 1 — B.Tech */}
          <article
            ref={b1WrapRef}
            className="relative w-full lg:w-[46vw] max-w-[620px] shrink-0 p-5 sm:p-7 md:p-8 bg-white/85 text-[#0A0A0B] will-change-transform"
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
            >
              <rect
                ref={b1OutlineRef}
                x="0"
                y="0"
                width="100%"
                height="100%"
                fill="none"
                stroke="rgba(10,10,11,0.22)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute right-4 top-2 italic font-light leading-none text-transparent"
              style={{
                fontFamily: "'Bodoni Moda', serif",
                fontSize: 'clamp(4.5rem, 9vw, 8.5rem)',
                WebkitTextStroke: '1px rgba(10, 10, 11, 0.08)',
              }}
            >
              001
            </span>

            <div className="relative z-10 flex items-center justify-between gap-3 text-[11px] font-mono text-black/50 border-b border-black/10 pb-3 mb-4">
              <span>Block 001 · Phase II</span>
              <span ref={b1TimeRef} className="tabular-nums">2025 — 2025</span>
            </div>

            <div className="relative z-10 space-y-2.5 mb-5">
              <h3
                data-cursor="text"
                className="b1-title font-arsenica text-[clamp(1.65rem,3vw,2.75rem)] leading-[0.98] text-[#0A0A0B]"
              >
                Bachelor of Technology, Computer Engineering
              </h3>
              <p className="b1-payload text-sm text-black/65 font-light">
                MIT Academy of Engineering, Alandi, Pune
              </p>
              <div className="b1-payload pt-2 inline-block">
                <p
                  className="text-lg md:text-xl italic font-light text-[#0A0A0B] pb-1"
                  style={{ fontFamily: "'Bodoni Moda', serif" }}
                >
                  future focus: Systems &amp; Architecture
                </p>
                <svg viewBox="0 0 320 12" className="w-full h-3 overflow-visible" fill="none">
                  <path
                    ref={bodoniUnderlineRef}
                    d="M 2 7 Q 160 2 318 8"
                    stroke={ACCENT_COLOR}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div className="relative z-10 space-y-1 text-[11px] font-mono text-black/50 border-t border-black/10 pt-3">
              <div className="flex justify-between gap-4">
                <span className="text-black/35 shrink-0">prev</span>
                <span ref={b1PrevRef} className="truncate" aria-hidden="true">
                  ----------------
                </span>
                <span className="sr-only">{BLOCK_0_HASH}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-black/35 shrink-0">hash</span>
                <span ref={b1HashRef} className="truncate text-[#0A0A0B] tabular-nums" aria-hidden="true">
                  ----------------
                </span>
                <span className="sr-only">{BLOCK_1_HASH}</span>
              </div>
              <div className="flex items-center justify-between gap-4 pt-1">
                <span>
                  nonce <span ref={b1NonceRef} className="tabular-nums text-[#0A0A0B]">0</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyPreimage('b1', BLOCK_1_PREIMAGE)}
                  className="ferro-btn text-[11px] font-mono underline underline-offset-4 hover:opacity-70 cursor-pointer"
                  style={{ color: ACCENT_COLOR }}
                >
                  {copiedBlock === 'b1' ? 'Copied shasum cmd ✓' : 'Verify SHA-256 ↗'}
                </button>
              </div>
            </div>
          </article>

          {/* BLOCK 002 — Pending Next Block (no CSS animate-pulse; GSAP pulses after reveal) */}
          <div
            ref={b2WrapRef}
            aria-hidden="true"
            className="hidden lg:flex w-[22vw] max-w-[260px] h-[280px] shrink-0 border border-dashed border-black/25 p-6 flex-col justify-between text-black/50 will-change-transform"
          >
            <span className="text-[11px] font-mono">Block 002</span>
            <span className="text-xs font-mono" style={{ color: ACCENT_COLOR }}>
              Pending — 2028
            </span>
          </div>
        </div>
      </div>

      {/* Quiet Footer Note + Corner Progress Readout */}
      <div
        aria-hidden="true"
        className="absolute bottom-6 left-5 sm:left-8 md:left-12 lg:left-16 z-30 text-[10px] font-mono text-black/35"
      >
        Demo ledger · SHA-256 verifiable locally
      </div>

      <div
        aria-hidden="true"
        className="absolute bottom-6 right-5 sm:right-8 md:right-12 z-30 flex items-center gap-3 text-xs font-mono text-black/55"
      >
        <span ref={cornerReadoutRef} className="tabular-nums">BLOCK 00 / 01</span>
        <div className="w-[2px] h-9 bg-black/10 overflow-hidden">
          <div
            ref={progressBarRef}
            className="w-full h-full will-change-transform"
            style={{ backgroundColor: ACCENT_COLOR }}
          />
        </div>
      </div>

      {/* Clean White Exit Wipe -> hands off to Certifications / Skills */}
      <div
        ref={exitWipeRef}
        aria-hidden="true"
        data-cursor-hide="true"
        className="pointer-events-none absolute inset-0 bg-white z-40 will-change-transform"
      />
    </section>
  );
};

export default Education;
