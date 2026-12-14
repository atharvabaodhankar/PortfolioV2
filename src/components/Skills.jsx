import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import useFontsReady from '../hooks/useFontsReady';
import { refreshInOrder } from '../lib/scrollOrder';
import './Skills.css';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/*
 * "Areas of Craft" as a system stack: six isometric layers from cloud infrastructure up to the
 * application. Desktop pins the section, explodes the stack, then climbs it layer by layer.
 * Smaller screens and reduced motion get a sticky stack with a readable list.
 */

const LAYERS = [
  {
    code: 'INFRA',
    name: 'Cloud & Infrastructure',
    line: 'AWS-certified foundations: compute, storage, networking and the pipelines that ship to them.',
    skills: ['AWS', 'Docker', 'Linux', 'GitHub Actions', 'DigitalOcean', 'Managed Databases', 'Object Storage'],
  },
  {
    code: 'SYSTEMS',
    name: 'Distributed Systems',
    line: 'Services that stay fast under load: real-time transport, event flows and data stores built to scale out.',
    skills: ['Node.js', 'Express.js', 'Redis', 'ScyllaDB', 'WebSockets', 'WebRTC', 'Event-driven Systems'],
  },
  {
    code: 'PROTOCOL',
    name: 'Blockchain Protocols',
    line: 'Smart contracts and on-chain logic designed for security, clarity and long-lived protocol design.',
    skills: ['Solidity', 'Ethereum', 'Polygon', 'Smart Contracts', 'Hardhat', 'Ethers.js', 'IPFS'],
  },
  {
    code: 'ACCOUNTS',
    name: 'Account Abstraction',
    line: 'Wallets that feel like apps: ERC-4337 smart accounts, gas sponsorship and UserOperation tooling.',
    skills: ['ERC-4337', 'Smart Wallets', 'Bundlers', 'Paymasters', 'UserOperations', 'Viem'],
  },
  {
    code: 'PRIVACY',
    name: 'Zero-Knowledge & Cryptography',
    line: 'Prove the claim, keep the data: ZK circuits, soulbound credentials and client-side encryption.',
    skills: ['Circom', 'Groth16', 'SnarkJS', 'Poseidon', 'ERC-5192', 'Web Crypto API', 'AES-256-GCM'],
  },
  {
    code: 'APP',
    name: 'Apps & Interfaces',
    line: 'The layer people touch: dApps and full-stack products with motion, AI and wallets built in.',
    skills: ['TypeScript', 'React', 'Next.js', 'REST APIs', 'GSAP', 'OpenAI API', 'RAG'],
  },
];

const pad = (n) => String(n).padStart(2, '0');

const CLOSED_GAP = 14; // px between plates before the stack explodes
const OPEN_GAP = 64; // px between plates when exploded
const LIFT = 46; // extra px the active plate rises
const DIM = 0.72; // opacity of the white fog over inactive plates

const Skills = () => {
  const fontsReady = useFontsReady();
  const sectionRef = useRef(null);
  const sceneRef = useRef(null);
  const spinRef = useRef(null);
  const tiltRef = useRef(null);

  useGSAP(
    () => {
      // Split and measure text only with the real fonts
      if (!fontsReady) return undefined;
      const section = sectionRef.current;
      const q = gsap.utils.selector(section);
      const slots = q('.craft-slot');
      const plates = q('.craft-plate');
      const skins = q('.craft-skin');
      const fogs = q('.craft-fog');
      const panels = q('.craft-panel');
      const navItems = q('.craft-nav-item');
      const beam = q('.craft-beam')[0];
      const counter = q('.craft-counter')[0];
      const last = LAYERS.length - 1;

      const setActiveNav = (i) => {
        // The index lists the top layer first, so count from the end
        navItems.forEach((el, n) => el.classList.toggle('is-active', last - n === i));
        if (counter) counter.textContent = pad(i + 1);
      };

      const heading = new SplitText(q('.craft-title'), { type: 'lines,words', linesClass: 'overflow-hidden' });

      const mm = gsap.matchMedia();

      /* ---------------- Desktop: pinned climb through the stack ---------------- */
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        section.dataset.mode = 'pinned';

        gsap.set(slots, { z: (i) => i * CLOSED_GAP });
        gsap.set(plates, { z: 0 });
        gsap.set(fogs, { opacity: 0 });
        gsap.set(skins, { opacity: 0 });
        gsap.set(beam, { rotationX: 90, transformOrigin: '50% 0%', height: last * OPEN_GAP + LIFT, scaleY: 0 });
        gsap.set(panels, { autoAlpha: 0, y: 40 });
        gsap.set(sceneRef.current, { rotationX: 64 });
        gsap.set(spinRef.current, { rotationZ: -50 });
        setActiveNav(0);

        // Heading and stack rise into place before the pin takes over
        gsap.from(heading.words, {
          yPercent: 110,
          duration: 1,
          stagger: 0.06,
          ease: 'power4.out',
          scrollTrigger: { trigger: section, start: 'top 75%', once: true },
        });
        gsap.from(plates, {
          y: 220,
          opacity: 0,
          duration: 1.1,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 70%', once: true },
        });

        let current = 0;
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${window.innerHeight * (LAYERS.length * 0.85 + 1)}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const units = self.progress * tl.duration();
              const i = gsap.utils.clamp(0, last, Math.floor(units - 1));
              if (i !== current) {
                current = i;
                setActiveNav(i);
              }
            },
          },
        });

        // 1. The stack explodes and the camera eases round
        tl.to(slots, { z: (i) => i * OPEN_GAP, duration: 1, ease: 'power3.inOut' }, 0)
          .to(sceneRef.current, { rotationX: 58, duration: LAYERS.length + 1, ease: 'none' }, 0)
          .to(spinRef.current, { rotationZ: -32, duration: LAYERS.length + 1, ease: 'none' }, 0)
          .to(fogs, { opacity: (i) => (i === 0 ? 0 : DIM), duration: 0.4 }, 0.8)
          .to(panels[0], { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 0.7)
          .to(skins[0], { opacity: 1, duration: 0.4 }, 0.8)
          .to(plates[0], { z: LIFT, duration: 0.5 }, 0.8);

        // 2. Climb: each layer lights up as the data beam reaches it
        for (let i = 1; i <= last; i++) {
          const at = i + 0.6;
          tl.to(beam, { scaleY: i / last, duration: 0.6, ease: 'power1.inOut' }, at - 0.2)
            .to(plates[i - 1], { z: 0, duration: 0.5 }, at)
            .to(fogs[i - 1], { opacity: DIM, duration: 0.5 }, at)
            .to(skins[i - 1], { opacity: 0, duration: 0.4 }, at)
            .to(plates[i], { z: LIFT, duration: 0.5 }, at)
            .to(fogs[i], { opacity: 0, duration: 0.5 }, at)
            .to(skins[i], { opacity: 1, duration: 0.4 }, at + 0.1)
            .to(panels[i - 1], { autoAlpha: 0, y: -40, duration: 0.4, ease: 'power2.in' }, at)
            .fromTo(panels[i], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, at + 0.3);
        }

        // 3. Whole stack lights up together before handing off
        tl.to(fogs, { opacity: 0, duration: 0.5, stagger: 0.04 }, last + 1.4)
          .to(skins, { opacity: 0.55, duration: 0.5, stagger: 0.04 }, last + 1.4)
          .to({}, { duration: 0.4 });

        // Pointer parallax on the stage
        const rx = gsap.quickTo(tiltRef.current, 'rotationX', { duration: 0.8, ease: 'power3.out' });
        const ry = gsap.quickTo(tiltRef.current, 'rotationY', { duration: 0.8, ease: 'power3.out' });
        const onMove = (e) => {
          const r = section.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 10);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
        };
        section.addEventListener('mousemove', onMove);

        return () => {
          section.removeEventListener('mousemove', onMove);
          delete section.dataset.mode;
        };
      });

      /* ---------------- Mobile, tablet and reduced motion: sticky stack + list ---------------- */
      mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        gsap.set(slots, { z: (i) => i * (still ? OPEN_GAP * 0.6 : CLOSED_GAP) });
        gsap.set(sceneRef.current, { rotationX: 60 });
        gsap.set(spinRef.current, { rotationZ: -45 });
        gsap.set(beam, {
          rotationX: 90,
          transformOrigin: '50% 0%',
          height: last * OPEN_GAP * 0.6 + LIFT * 0.6,
          scaleY: still ? 1 : 0,
        });

        const highlight = (i) => {
          plates.forEach((p, n) => gsap.to(p, { z: n === i ? LIFT * 0.6 : 0, duration: 0.4, overwrite: 'auto' }));
          fogs.forEach((f, n) => gsap.to(f, { opacity: n === i ? 0 : DIM, duration: 0.4, overwrite: 'auto' }));
          skins.forEach((s, n) => gsap.to(s, { opacity: n === i ? 1 : 0, duration: 0.4, overwrite: 'auto' }));
          gsap.to(beam, { scaleY: i / last, duration: 0.5, overwrite: 'auto' });
          setActiveNav(i);
        };

        if (!still) {
          gsap.to(slots, {
            z: (i) => i * OPEN_GAP * 0.6,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top 80%', end: 'top 10%', scrub: true },
          });
          panels.forEach((panel) =>
            gsap.from(panel.children, {
              y: 30,
              opacity: 0,
              duration: 0.8,
              stagger: 0.08,
              ease: 'power3.out',
              scrollTrigger: { trigger: panel, start: 'top 85%', once: true },
            })
          );
        }

        panels.forEach((panel, i) =>
          ScrollTrigger.create({
            trigger: panel,
            start: 'top 60%',
            end: 'bottom 60%',
            onToggle: (self) => self.isActive && highlight(i),
          })
        );
        highlight(0);
      });

      refreshInOrder();

      return () => {
        mm.revert();
        heading.revert();
      };
    },
    { scope: sectionRef, dependencies: [fontsReady], revertOnUpdate: true }
  );

  return (
    <section id="craft" ref={sectionRef} className="craft relative w-full bg-[#FAFAF9] text-[#0A0A0B] overflow-x-clip">
      {/* Blueprint grid */}
      <div aria-hidden="true" className="craft-grid pointer-events-none absolute inset-0" />

      <div className="craft-frame relative max-w-[1600px] mx-auto px-6 md:px-12 lg:px-16">
        {/* Header */}
        <header className="craft-header flex items-end justify-between gap-6 pt-24 lg:pt-28">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-black/45 mb-5 flex items-center gap-3">
              <span className="inline-block w-2 h-2 rounded-full bg-[#D9381E]" />
              The stack · bare metal to browser
            </p>
            <h2 className="craft-title font-arsenica text-[clamp(3.2rem,8vw,8.5rem)] leading-[0.86] tracking-tight" data-cursor="text">
              Areas of Craft
            </h2>
          </div>
          <div className="hidden md:flex items-baseline gap-2 font-mono text-black/50 shrink-0 pb-3">
            <span className="text-[11px] uppercase tracking-[0.2em]">Layer</span>
            <span className="craft-counter text-3xl text-[#0A0A0B] tabular-nums">01</span>
            <span className="text-sm tabular-nums">/ {pad(LAYERS.length)}</span>
          </div>
        </header>

        <div className="craft-body grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-12">
          {/* Layer details */}
          <div className="craft-panels relative order-2 lg:order-1">
            {LAYERS.map((layer, i) => (
              <article key={layer.code} className="craft-panel" aria-labelledby={`craft-${layer.code}`}>
                <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.24em] text-black/45">
                  <span className="text-[#D9381E]">L{pad(i + 1)}</span>
                  <span className="h-px w-10 bg-black/20" />
                  <span>{layer.code}</span>
                </div>
                <h3
                  id={`craft-${layer.code}`}
                  data-cursor="text"
                  className="font-arsenica text-[clamp(2.2rem,4.2vw,4.6rem)] leading-[0.92] tracking-tight mt-5"
                >
                  {layer.name}
                </h3>
                <p className="mt-5 max-w-md text-[1.6rem] leading-relaxed text-black/60">{layer.line}</p>
                <ul className="mt-7 flex flex-wrap gap-2 max-w-lg" aria-label={`${layer.name} skills`}>
                  {layer.skills.map((skill) => (
                    <li
                      key={skill}
                      className="px-3.5 py-1.5 border border-black/15 rounded-full font-mono text-[12px] tracking-wide text-black/75 bg-white/70"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          {/* Isometric stack */}
          <div className="craft-stage relative order-1 lg:order-2" aria-hidden="true" data-cursor-hide>
            <div ref={tiltRef} className="craft-tilt">
              <div ref={sceneRef} className="craft-scene">
               <div ref={spinRef} className="craft-spin">
                <div className="craft-beam" />
                {LAYERS.map((layer, i) => (
                  <div key={layer.code} className="craft-slot">
                    <div className="craft-plate">
                      <div className="craft-skin" />
                      <div className="craft-fog" />
                      <span className="craft-plate-label">
                        L{pad(i + 1)} · {layer.code}
                      </span>
                      <span className="craft-plate-index">{pad(i + 1)}</span>
                      <span className="craft-plate-ring">
                        {layer.skills.map((s, n) => (
                          <i key={s} style={{ '--a': `${(360 / layer.skills.length) * n}deg` }} />
                        ))}
                      </span>
                    </div>
                  </div>
                ))}
               </div>
              </div>
            </div>

            {/* Layer index */}
            <ol className="craft-nav hidden lg:flex">
              {LAYERS.map((layer, i) => (
                <li key={layer.code} className="craft-nav-item">
                  <span className="tabular-nums">{pad(i + 1)}</span>
                  <span>{layer.name}</span>
                </li>
              )).reverse()}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
