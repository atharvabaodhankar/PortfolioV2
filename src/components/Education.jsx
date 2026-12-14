import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import useFontsReady from '../hooks/useFontsReady';
import { refreshInOrder } from '../lib/scrollOrder';
import './Education.css';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/*
 * Academic Journey — "Into the ink".
 * The title is a cut-out in a white sheet. Scrolling dives through the stem of the "i" into a dark
 * ledger where a giant odometer rolls 2022 → 2025 → 2028 while each chapter (block) is written,
 * then the scene seals into a single point. Smaller screens keep the pin with a tighter layout;
 * reduced motion gets a static, fully readable ledger.
 */

// Real SHA-256 blocks (verify with: printf '<preimage>' | shasum -a 256)
const BLOCK_0_HASH = '0000e7f530013e18ecfc4baa0b360a491714820afe2a9f90c1393fa632fddc82';
const BLOCK_1_HASH = '00000ffa505d2de19264526485cddfa89fbdb1555c46b9c936db50efaae15b80';
const BLOCK_0_PREIMAGE = `0|Diploma in Computer Technology|2022-2025|93.20|26447`;
const BLOCK_1_PREIMAGE = `1|B.Tech Computer Engineering|2025-2028|${BLOCK_0_HASH}|2613519`;

// B.Tech progress is computed live, so the ledger stays true over time
const BTECH_START = new Date(2025, 7, 1);
const BTECH_END = new Date(2028, 5, 30);
const btechProgress = () => {
  const p = (Date.now() - BTECH_START) / (BTECH_END - BTECH_START);
  return Math.round(gsap.utils.clamp(0, 1, p) * 100);
};

const CHAPTERS = [
  {
    block: '000',
    years: '2022 — 2025',
    title: 'Diploma in Computer Technology',
    school: 'Solapur Education Society’s Polytechnic, Solapur',
    hash: BLOCK_0_HASH,
    preimage: BLOCK_0_PREIMAGE,
  },
  {
    block: '001',
    years: '2025 — 2028',
    title: 'B.Tech, Computer Engineering',
    school: 'MIT Academy of Engineering, Alandi, Pune',
    hash: BLOCK_1_HASH,
    preimage: BLOCK_1_PREIMAGE,
  },
  {
    block: '002',
    years: '2028 —',
    title: 'The Next Block',
    school: 'Pending. Until then: shipping on-chain systems, cloud infrastructure and open-source tooling.',
  },
];

const readViewport = () =>
  typeof window === 'undefined'
    ? { w: 1440, h: 900 }
    : { w: document.documentElement.clientWidth, h: window.innerHeight };

const short = (hash) => `${hash.slice(0, 8)}…${hash.slice(-4)}`;

// One odometer column: digits 0–9 plus a trailing 0 so the roll can wrap smoothly
const OdometerColumn = () => (
  <span className="edu-odo-col">
    <span className="edu-odo-strip">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => (
        <span key={i}>{d}</span>
      ))}
    </span>
  </span>
);

const PLACES = [1000, 100, 10, 1];

// Continuous odometer position for a column: integer digit plus carry while the next-lower column wraps
const columnPosition = (value, place) => {
  const digit = Math.floor(value / place) % 10;
  const rem = value % place;
  const carry = place === 1 ? rem : Math.max(0, rem - (place - 1));
  return digit + carry;
};

const Education = () => {
  const sectionRef = useRef(null);
  const fontsReady = useFontsReady();
  // Measured synchronously so the first render (and the timeline built from it) is already correct
  const [size, setSize] = useState(readViewport);
  const [copied, setCopied] = useState(null);
  const progress = btechProgress();

  // Only resize the cut-out sheet for real layout changes (width, or a big height change); mobile
  // address-bar show/hide must not rebuild anything. The pinned timeline itself is never rebuilt
  // for a resize: ScrollTrigger refreshes it in place, so pin order with later sections stays right.
  useEffect(() => {
    const onResize = () =>
      setSize((prev) => {
        const next = readViewport();
        return next.w !== prev.w || Math.abs(next.h - prev.h) > 160 ? next : prev;
      });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // After the sheet re-renders at a new size, recompute the dive point and pin positions
  const firstSize = useRef(true);
  useEffect(() => {
    if (firstSize.current) {
      firstSize.current = false;
      return;
    }
    refreshInOrder();
  }, [size.w, size.h]);

  const copyPreimage = async (id, preimage) => {
    try {
      await navigator.clipboard.writeText(`printf '${preimage}' | shasum -a 256`);
      setCopied(id);
      setTimeout(() => setCopied(null), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  useGSAP(
    () => {
      if (!fontsReady) return undefined;
      const section = sectionRef.current;
      const q = gsap.utils.selector(section);
      const strips = q('.edu-odo-strip');
      const odoState = { year: 2022 };
      const renderOdometer = () =>
        strips.forEach((strip, i) => {
          gsap.set(strip, { yPercent: (-100 / 11) * columnPosition(odoState.year, PLACES[i]) });
        });

      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          desktop: '(min-width: 1024px)',
        },
        (ctx) => {
          const { motion, desktop } = ctx.conditions;

          if (!motion) {
            odoState.year = 2028;
            renderOdometer();
            return undefined;
          }

          section.dataset.mode = 'pinned';
          const zoomGroup = q('.edu-cut-group')[0];
          const sheet = q('.edu-sheet')[0];
          const cutText = q('.edu-cut-word')[0];
          const chapters = q('.edu-chapter');
          const titleSplits = chapters.map(
            (c) => new SplitText(c.querySelector('.edu-chapter-title'), { type: 'lines', linesClass: 'edu-line' })
          );
          const score = q('.edu-score-value')[0];
          const scoreState = { v: 0 };
          const bar = q('.edu-progress-fill')[0];

          // Dive point: centre of the stem of the "i" in "Academic"
          const divePoint = () => {
            try {
              const box = cutText.getExtentOfChar(6);
              return `${box.x + box.width / 2} ${box.y + box.height * 0.66}`;
            } catch {
              return `${window.innerWidth / 2} ${window.innerHeight / 2}`;
            }
          };

          odoState.year = 2022;
          renderOdometer();
          gsap.set(chapters, { autoAlpha: 0 });
          gsap.set(q('.edu-chapter-meta, .edu-chapter-body'), { y: 24, autoAlpha: 0 });
          titleSplits.forEach((s) => gsap.set(s.lines, { yPercent: 110 }));
          gsap.set(q('.edu-odo'), { scale: 1.25, autoAlpha: 0 });
          gsap.set(q('.edu-rail-fill'), { scaleX: 0 });
          gsap.set(q('.edu-node'), { scale: 0.4, autoAlpha: 0 });
          gsap.set(q('.edu-hud'), { autoAlpha: 0 });
          gsap.set(q('.edu-dark'), { clipPath: 'circle(150% at 50% 50%)' });
          gsap.set(q('.edu-seal'), { scale: 0, autoAlpha: 0 });
          gsap.set(bar, { scaleX: 0 });

          // The sheet's letters rise in before the pin begins
          gsap.from(q('.edu-intro > *'), {
            y: 30,
            autoAlpha: 0,
            duration: 1,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: section, start: 'top 70%', once: true },
          });

          const showChapter = (i, at) => {
            const c = chapters[i];
            tl.set(c, { autoAlpha: 1 }, at)
              .to(c.querySelector('.edu-chapter-meta'), { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out' }, at)
              .to(titleSplits[i].lines, { yPercent: 0, duration: 0.6, stagger: 0.08, ease: 'power4.out' }, at + 0.05)
              .to(c.querySelectorAll('.edu-chapter-body'), { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, at + 0.2)
              .to(q('.edu-node')[i], { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'back.out(2)' }, at);
          };
          const hideChapter = (i, at) => {
            const c = chapters[i];
            tl.to(titleSplits[i].lines, { yPercent: -110, duration: 0.45, stagger: 0.05, ease: 'power3.in' }, at)
              .to(c.querySelectorAll('.edu-chapter-meta, .edu-chapter-body'), { y: -20, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, at)
              .set(c, { autoAlpha: 0 }, at + 0.5);
          };

          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: () => `+=${window.innerHeight * (desktop ? 6.5 : 5)}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // 1. Dive through the ink
          tl.to(q('.edu-intro'), { autoAlpha: 0, y: -30, duration: 0.3 }, 0.1)
            .to(zoomGroup, { scale: desktop ? 90 : 70, svgOrigin: divePoint, duration: 1.3, ease: 'power3.in' }, 0.1)
            .to(sheet, { opacity: 0, duration: 0.3 }, 1.05)
            .to(q('.edu-odo'), { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'power3.out' }, 1.2)
            .to(q('.edu-hud'), { autoAlpha: 1, duration: 0.4 }, 1.3);

          // 2. Block 000 — Diploma
          showChapter(0, 1.5);
          tl.to(scoreState, {
            v: 93.2,
            duration: 0.9,
            ease: 'power2.out',
            onUpdate: () => (score.textContent = `${scoreState.v.toFixed(2)}%`),
          }, 1.8)
            .to(q('.edu-rail-fill'), { scaleX: 0.5, duration: 1.8 }, 1.6)
            .to(odoState, { year: 2025, duration: 1.2, ease: 'power2.inOut', onUpdate: renderOdometer }, 2.4);
          hideChapter(0, 3.2);

          // 3. Block 001 — B.Tech, mined live
          showChapter(1, 3.8);
          tl.to(bar, { scaleX: progress / 100, duration: 0.9, ease: 'power2.out' }, 4.0)
            .to(q('.edu-rail-fill'), { scaleX: 1, duration: 1.8 }, 3.8)
            .to(odoState, { year: 2028, duration: 1.2, ease: 'power2.inOut', onUpdate: renderOdometer }, 4.6);
          hideChapter(1, 5.35);

          // 4. Block 002 — pending
          showChapter(2, 6.05);
          tl.to(q('.edu-node-pending'), { boxShadow: '0 0 0 10px rgba(217,56,30,0.15)', duration: 0.4, repeat: 1, yoyo: true }, 6.3);

          // 5. Seal: the ledger collapses into a single point
          tl.to(q('.edu-dark'), { clipPath: 'circle(0% at 50% 50%)', duration: 1, ease: 'power3.inOut' }, 7.2)
            .to(q('.edu-seal'), { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(3)' }, 7.95)
            .to(q('.edu-seal'), { scale: 0, autoAlpha: 0, duration: 0.25, ease: 'power2.in' }, 8.25);

          return () => {
            titleSplits.forEach((s) => s.revert());
            delete section.dataset.mode;
          };
        }
      );

      refreshInOrder();
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [fontsReady], revertOnUpdate: true }
  );

  // Title metrics for the cut-out sheet
  const fontSize = Math.min(size.w * 0.17, size.h * 0.3);
  const lineGap = fontSize * 0.88;

  return (
    <section id="education" ref={sectionRef} className="edu relative w-full bg-white" aria-labelledby="edu-heading">
      <h2 id="edu-heading" className="sr-only">
        Academic Journey
      </h2>

      {/* ---------- Dark ledger (revealed through the letters) ---------- */}
      <div className="edu-dark">
        <div aria-hidden="true" className="edu-glow" />
        <div aria-hidden="true" className="edu-grain" />

        {/* Giant odometer year */}
        <div aria-hidden="true" className="edu-odo">
          {PLACES.map((p) => (
            <OdometerColumn key={p} />
          ))}
        </div>

        {/* HUD corners */}
        <div className="edu-hud edu-hud-tl" aria-hidden="true">
          Academic Journey <span>/ proof of learning</span>
        </div>
        <div className="edu-hud edu-hud-tr" aria-hidden="true">
          SHA-256 · verifiable locally
        </div>

        {/* Chapters */}
        <div className="edu-chapters">
          {CHAPTERS.map((c, i) => (
            <article key={c.block} className={`edu-chapter ${i === 2 ? 'is-pending' : ''}`}>
              <p className="edu-chapter-meta">
                <span className="edu-tag">Block #{c.block}</span>
                <span>{c.years}</span>
              </p>
              <h3 className="edu-chapter-title font-arsenica">
                {c.title}
              </h3>
              <p className="edu-chapter-body edu-school">{c.school}</p>

              {i === 0 && (
                <div className="edu-chapter-body edu-metric">
                  <span className="edu-score-value">93.20%</span>
                  <span className="edu-metric-label">Final score · Distinction</span>
                </div>
              )}

              {i === 1 && (
                <div className="edu-chapter-body edu-metric edu-metric-progress">
                  <div className="edu-progress" role="img" aria-label={`Degree about ${progress}% complete`}>
                    <div className="edu-progress-fill" />
                  </div>
                  <span className="edu-metric-label">
                    {progress}% mined · focus: blockchain, Web3 &amp; cloud systems
                  </span>
                </div>
              )}

              {c.hash && (
                <div className="edu-chapter-body edu-hash">
                  <span>hash</span>
                  <code title={c.hash}>{short(c.hash)}</code>
                  <button type="button" onClick={() => copyPreimage(c.block, c.preimage)} data-cursor="copy">
                    {copied === c.block ? 'shasum command copied ✓' : 'Verify ↗'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Chain rail */}
        <div className="edu-rail" aria-hidden="true">
          <div className="edu-rail-line">
            <div className="edu-rail-fill" />
          </div>
          {CHAPTERS.map((c, i) => (
            <div key={c.block} className="edu-node-wrap" style={{ left: `${i * 50}%` }}>
              <span className={`edu-node ${i === 2 ? 'edu-node-pending' : ''}`} />
              <span className="edu-node-label">{c.years.slice(0, 4)}</span>
            </div>
          ))}
        </div>
      </div>

      <span aria-hidden="true" className="edu-seal" />

      {/* ---------- White sheet with the title cut out ---------- */}
      <svg className="edu-sheet" width={size.w} height={size.h} aria-hidden="true">
        <defs>
          <mask id="edu-cut" maskUnits="userSpaceOnUse" x="0" y="0" width={size.w} height={size.h}>
            <rect width={size.w} height={size.h} fill="#fff" />
            <g className="edu-cut-group">
              <text
                className="edu-cut-word"
                x={size.w / 2}
                y={size.h / 2 - lineGap * 0.12}
                textAnchor="middle"
                fontSize={fontSize}
              >
                Academic
              </text>
              <text x={size.w / 2} y={size.h / 2 + lineGap * 0.82} textAnchor="middle" fontSize={fontSize}>
                Journey
              </text>
            </g>
          </mask>
        </defs>
        <rect width={size.w} height={size.h} fill="#fff" mask="url(#edu-cut)" />
      </svg>

      <div className="edu-intro" aria-hidden="true">
        <p>
          <span className="edu-dot" /> Chapter · education
        </p>
        <p>Scroll to dive in ↓</p>
      </div>
    </section>
  );
};

export default Education;
