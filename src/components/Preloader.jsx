import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useLoader } from '../context/LoaderContext';

const COLS = 8;
const ROWS = 5;
const TOTAL = COLS * ROWS;

const ORBS = [
  { size: 42, radius: 46, dur: 2.8, dir: 1, delay: 0 },
  { size: 34, radius: 56, dur: 3.4, dir: -1, delay: -0.9 },
  { size: 28, radius: 40, dur: 2.3, dir: 1, delay: -1.5 },
  { size: 22, radius: 62, dur: 4.0, dir: -1, delay: -2.2 },
  { size: 18, radius: 50, dur: 3.0, dir: 1, delay: -0.6 },
];

const Preloader = ({ progress = 0 }) => {
  const { isLoaded } = useLoader();
  const containerRef = useRef(null);
  const coreRef = useRef(null);
  const pulse1Ref = useRef(null);
  const pulse2Ref = useRef(null);
  const counterRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set('.ms-tile', { scale: 1.02, opacity: 1, force3D: true });
      gsap.set([pulse1Ref.current, pulse2Ref.current], { scale: 0.4, opacity: 0, force3D: true });

      gsap.to(coreRef.current, {
        scale: 1.08,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        force3D: true,
      });

      ORBS.forEach((orb, idx) => {
        gsap.to(`.ms-arm-${idx}`, {
          rotation: orb.dir * 360,
          duration: orb.dur,
          repeat: -1,
          ease: 'none',
          force3D: true,
        });

        // Uniform scale & radial pull so droplets stay 100% round
        gsap.to(`.ms-droplet-${idx}`, {
          x: orb.radius * 0.3,
          duration: orb.dur * 0.5,
          delay: orb.delay,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          force3D: true,
        });
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const clamped = Math.min(Math.max(Math.round(progress), 0), 100);
    if (counterRef.current) {
      gsap.to(counterRef.current, {
        innerText: clamped,
        duration: 0.35,
        ease: 'power2.out',
        snap: { innerText: 1 },
        onUpdate: () => {
          if (counterRef.current) {
            counterRef.current.innerText = String(Math.round(Number(counterRef.current.innerText) || 0)).padStart(3, '0');
          }
        },
      });
    }
  }, [progress]);

  useEffect(() => {
    if (!isLoaded || !containerRef.current || !isVisible) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setIsVisible(false),
      });

      tl.to('.ms-droplet', {
        x: 0,
        scale: 0.65,
        duration: 0.4,
        ease: 'expo.in',
        force3D: true,
      })
        .to('.ms-hud', { opacity: 0, duration: 0.25, ease: 'power2.in' }, '<')
        .to(coreRef.current, { scale: 0.8, duration: 0.14, ease: 'power2.in' })
        .to(coreRef.current, { scale: 1.25, duration: 0.16, ease: 'power3.out' })
        .to(pulse1Ref.current, { scale: 6.5, opacity: 0.55, duration: 0.5, ease: 'power3.out' }, '<')
        .to(pulse2Ref.current, { scale: 4.5, opacity: 0.35, duration: 0.45, ease: 'power3.out' }, '<+0.06')
        .to([pulse1Ref.current, pulse2Ref.current], { opacity: 0, duration: 0.22 }, '-=0.2')
        .to('.ms-stage', { scale: 0, opacity: 0, duration: 0.28, ease: 'power3.in' }, '-=0.45')
        .to(
          '.ms-tile',
          {
            scale: 0,
            opacity: 0,
            duration: 0.55,
            ease: 'expo.inOut',
            force3D: true,
            stagger: {
              amount: 0.5,
              from: 'center',
              grid: [ROWS, COLS],
            },
          },
          '-=0.35'
        );
    }, containerRef);
    return () => ctx.revert();
  }, [isLoaded, isVisible]);

  if (!isVisible) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-[99999] select-none overflow-hidden pointer-events-none"
    >
      {/* Shatter Mosaic Grid */}
      <div
        className="grid w-full h-full"
        style={{
          gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: TOTAL }).map((_, i) => (
          <div
            key={i}
            className="ms-tile bg-[#0A0A0B] will-change-transform"
            style={{ backfaceVisibility: 'hidden' }}
          />
        ))}
      </div>

      {/* SVG Gooey Filter — tuned for plump round droplets */}
      <svg className="hidden">
        <defs>
          <filter id="goo-mercury-shatter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      {/* Center Liquid Mercury Stage */}
      <div className="ms-stage absolute inset-0 flex items-center justify-center">
        <div
          className="relative w-80 h-80 flex items-center justify-center"
          style={{ filter: 'url(#goo-mercury-shatter)' }}
        >
          <div
            ref={coreRef}
            className="w-20 h-20 rounded-full bg-white will-change-transform"
          />

          {ORBS.map((orb, idx) => (
            <div
              key={idx}
              className={`ms-arm-${idx} absolute inset-0 flex items-center justify-center will-change-transform`}
            >
              <div
                className={`ms-droplet ms-droplet-${idx} rounded-full bg-white will-change-transform`}
                style={{
                  width: orb.size,
                  height: orb.size,
                  transform: `translateX(${orb.radius}px)`,
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Double Shockwave Rings */}
      <div
        ref={pulse1Ref}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-white/60 pointer-events-none will-change-transform"
      />
      <div
        ref={pulse2Ref}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-white/35 pointer-events-none will-change-transform"
      />

      {/* Minimal Counter */}
      <span
        ref={counterRef}
        className="ms-hud absolute bottom-8 right-8 text-xs font-mono tracking-[0.25em] text-white/60 tabular-nums"
      >
        000
      </span>
    </div>
  );
};

export default Preloader;
