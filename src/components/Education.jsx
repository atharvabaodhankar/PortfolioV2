import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { refreshInOrder } from '../lib/scrollOrder';
import './Education.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * Academic Journey — "One ribbon".
 * Six years on a single strip of paper. Scrolling flies a camera along it: the title, the diploma,
 * the degree, then 2028. The ribbon is inked up to today's date and blank after it. The WebGL scene
 * lives in lib/ribbon.js and loads only when the section is near. Reduced motion, or no WebGL2,
 * gets the same content as a plain page.
 */

// Real SHA-256 blocks (verify with: printf '<preimage>' | shasum -a 256)
const BLOCK_0_HASH = '0000e7f530013e18ecfc4baa0b360a491714820afe2a9f90c1393fa632fddc82';
const BLOCK_1_HASH = '00000ffa505d2de19264526485cddfa89fbdb1555c46b9c936db50efaae15b80';
const BLOCK_0_PREIMAGE = `0|Diploma in Computer Technology|2022-2025|93.20|26447`;
const BLOCK_1_PREIMAGE = `1|B.Tech Computer Engineering|2025-2028|${BLOCK_0_HASH}|2613519`;

// B.Tech progress is computed live, so the ink always stops at today
const BTECH_START = new Date(2025, 7, 1);
const BTECH_END = new Date(2028, 5, 30);
const btechProgress = () => gsap.utils.clamp(0, 1, (Date.now() - BTECH_START) / (BTECH_END - BTECH_START));

const CHAPTERS = [
  {
    id: 'diploma',
    years: '2022 to 2025',
    title: 'Diploma in Computer Technology',
    school: 'Solapur Education Society’s Polytechnic, Solapur',
    note: 'Final score, with distinction',
    hash: BLOCK_0_HASH,
    preimage: BLOCK_0_PREIMAGE,
  },
  {
    id: 'btech',
    years: '2025 to 2028',
    title: 'B.Tech, Computer Engineering',
    school: 'MIT Academy of Engineering, Alandi, Pune',
    note: 'Complete as of today, focused on blockchain, Web3 and cloud systems',
    hash: BLOCK_1_HASH,
    preimage: BLOCK_1_PREIMAGE,
  },
  {
    id: 'next',
    years: '2028 onwards',
    title: 'Unwritten',
    school: 'Until then: shipping on-chain systems, cloud infrastructure and open-source tooling.',
  },
];

const canFly = () => {
  if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return typeof window.WebGL2RenderingContext !== 'undefined';
};

const Education = () => {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const [flying, setFlying] = useState(canFly);
  const [copied, setCopied] = useState(null);
  const [progress] = useState(btechProgress);
  const percent = Math.round(progress * 100);

  const copyPreimage = async (id, preimage) => {
    try {
      await navigator.clipboard.writeText(`printf '${preimage}' | shasum -a 256`);
      setCopied(id);
      setTimeout(() => setCopied(null), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  // Follow the system setting if it changes while the page is open
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setFlying(canFly());
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useGSAP(
    () => {
      refreshInOrder();
      if (!flying) return undefined;

      const section = sectionRef.current;
      const canvas = canvasRef.current;
      const q = gsap.utils.selector(section);
      const narrow = () => window.innerWidth / window.innerHeight < 0.9;

      /* ---------- Camera path ---------- */
      const view = { s: 6, glide: 0, tall: 1.95, wide: 2.7, yaw: -0.2, pitch: 0.05, roll: 0.09, lift: 0 };
      const flat = { glide: 0, tall: 2.5, wide: 2.1, yaw: 0, pitch: 0, roll: 0, lift: 0.17 };
      const arrive = { value: 0 }; // 0 = section just entering, 1 = pinned

      const tl = gsap.timeline({
        defaults: { ease: 'sine.inOut' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${window.innerHeight * 6.5}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      const chapters = q('.edu-chapter');
      gsap.set(chapters, { autoAlpha: 0 });
      const show = (i, at) => {
        const rise = chapters[i].querySelectorAll('.edu-rise');
        tl.set(chapters[i], { autoAlpha: 1 }, at).fromTo(
          rise,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' },
          at
        );
      };
      const hide = (i, at) => {
        const rise = chapters[i].querySelectorAll('.edu-rise');
        tl.to(rise, { yPercent: -110, duration: 0.3, stagger: 0.03, ease: 'power2.in' }, at).set(
          chapters[i],
          { autoAlpha: 0 },
          at + 0.4
        );
      };

      // Title, then off around the first loop
      tl.to(view, { s: 11, glide: 2.6, tall: 4.4, wide: 3.4, yaw: 0.75, pitch: 0.42, roll: -0.12, duration: 0.9 }, 0.2)
        .to(view, { ...flat, s: 15.8, duration: 0.8 }, 1.1)
        .to(view, { s: 18.6, duration: 1.3, ease: 'none' }, 1.9);
      show(0, 1.75);
      hide(0, 3.05);

      // Through the corkscrew
      tl.to(view, { s: 23.7, glide: 2, tall: 3.9, wide: 3, yaw: -0.8, pitch: 0.3, roll: 0.2, lift: 0, duration: 0.8 }, 3.2)
        .to(view, { ...flat, s: 28.4, duration: 0.8 }, 4.0)
        .to(view, { s: 31.6, duration: 1.3, ease: 'none' }, 4.8);
      show(1, 4.65);
      hide(1, 5.95);

      // Last loop, blank paper from here on
      tl.to(view, { s: 36.3, glide: 2.6, tall: 4.4, wide: 3.4, yaw: 0.7, pitch: 0.45, roll: -0.15, lift: 0, duration: 0.8 }, 6.1)
        .to(view, { ...flat, s: 41, duration: 0.8 }, 6.9)
        .to(view, { s: 42.4, duration: 0.9, ease: 'none' }, 7.7);
      show(2, 7.55);
      hide(2, 8.55);

      // Pull back until all six years are in one frame
      tl.to(
        view,
        {
          s: 33,
          glide: 12,
          tall: 11.5,
          wide: () => (narrow() ? 10 : 22),
          yaw: () => (narrow() ? 1.2 : 0.85),
          pitch: 0.24,
          roll: -0.1,
          lift: 0,
          duration: 1.5,
          ease: 'power2.inOut',
        },
        8.7
      ).to({}, { duration: 0.35 });

      gsap.to(arrive, {
        value: 1,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: 1 },
      });

      /* ---------- Scene ---------- */
      let ribbon = null;
      let dead = false;
      let visible = false;
      let wind = 0;
      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const frame = { ...view };

      const resize = () => ribbon?.resize(section.clientWidth, section.clientHeight);
      const onPointer = (e) => {
        if (e.pointerType !== 'mouse') return;
        pointer.tx = e.clientX / window.innerWidth - 0.5;
        pointer.ty = e.clientY / window.innerHeight - 0.5;
      };

      const tick = (time) => {
        if (!ribbon || !visible) return;
        pointer.x += (pointer.tx - pointer.x) * 0.06;
        pointer.y += (pointer.ty - pointer.y) * 0.06;
        // Scroll speed blows through the paper
        const speed = Math.min(Math.abs(window.lenis?.velocity || 0) / 60, 1);
        wind += (speed - wind) * 0.06;
        const enter = 1 - arrive.value;
        Object.assign(frame, view);
        frame.yaw += pointer.x * 0.22 - enter * 0.9;
        frame.pitch += pointer.y * 0.16 + enter * 0.35;
        frame.tall += enter * 1.6;
        ribbon.render(frame, time, 0.018 + wind * 0.07);
      };

      const loader = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          loader.disconnect();
          import('../lib/ribbon')
            .then(({ createRibbon }) => (dead ? null : createRibbon(canvas, { progress })))
            .then((made) => {
              if (!made) return;
              if (dead) {
                made.destroy();
                return;
              }
              ribbon = made;
              resize();
              gsap.to(canvas, { opacity: 1, duration: 0.6 });
            })
            .catch((err) => {
              console.warn('Ribbon unavailable, showing the static version', err);
              if (!dead) setFlying(false);
            });
        },
        { rootMargin: '200% 0px' }
      );
      loader.observe(section);

      const watcher = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
      watcher.observe(section);

      const sizer = new ResizeObserver(resize);
      sizer.observe(section);
      window.addEventListener('pointermove', onPointer, { passive: true });
      gsap.ticker.add(tick);

      return () => {
        dead = true;
        loader.disconnect();
        watcher.disconnect();
        sizer.disconnect();
        window.removeEventListener('pointermove', onPointer);
        gsap.ticker.remove(tick);
        ribbon?.destroy();
      };
    },
    { scope: sectionRef, dependencies: [flying], revertOnUpdate: true }
  );

  return (
    <section id="education" ref={sectionRef} className={`edu ${flying ? 'is-flying' : ''}`} aria-labelledby="edu-heading">
      {flying && <canvas ref={canvasRef} className="edu-canvas" aria-hidden="true" />}

      <h2 id="edu-heading" className="edu-heading font-arsenica">
        Academic Journey
      </h2>

      <div className="edu-chapters">
        {CHAPTERS.map((c) => (
          <article key={c.id} className="edu-chapter">
            {/* Printed on the ribbon while flying, so visually hidden there */}
            <div className="edu-printed">
              <p className="edu-years">{c.years}</p>
              <h3 className="edu-title font-arsenica">{c.title}</h3>
            </div>

            <div className="edu-detail">
              <div className="edu-mask">
                <p className="edu-school edu-rise">{c.school}</p>
              </div>
              {c.hash && (
                <div className="edu-mask">
                  <button
                    type="button"
                    className="edu-verify edu-rise"
                    title={c.hash}
                    onClick={() => copyPreimage(c.id, c.preimage)}
                  >
                    {copied === c.id ? 'Copied. Paste it in a terminal' : `Verify hash ${c.hash.slice(0, 10)}…`}
                  </button>
                </div>
              )}
            </div>

            {c.note && (
              <div className="edu-figure">
                <div className="edu-mask">
                  <p className="edu-number edu-rise">{c.id === 'diploma' ? '93.20' : percent}%</p>
                </div>
                <div className="edu-mask">
                  <p className="edu-note edu-rise">{c.note}</p>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
};

export default Education;
