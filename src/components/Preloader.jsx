import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useLoader } from '../context/LoaderContext';

const COLS = 8;
const ROWS = 5;
const TOTAL = COLS * ROWS;

const Preloader = ({ progress = 0 }) => {
  const { isLoaded } = useLoader();
  const containerRef = useRef(null);
  const pulseRef = useRef(null);
  const counterRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set('.ms-tile', { scale: 1.02, opacity: 1, force3D: true });
      gsap.set(pulseRef.current, { scale: 0.4, opacity: 0, force3D: true });

      gsap.to('.ms-orb-1', { x: 42, y: -24, duration: 1.35, repeat: -1, yoyo: true, ease: 'sine.inOut', force3D: true });
      gsap.to('.ms-orb-2', { x: -44, y: 22, duration: 1.55, repeat: -1, yoyo: true, ease: 'sine.inOut', force3D: true });
      gsap.to('.ms-orb-3', { x: 22, y: 40, duration: 1.25, repeat: -1, yoyo: true, ease: 'sine.inOut', force3D: true });
      gsap.to('.ms-orb-4', { x: -24, y: -38, duration: 1.45, repeat: -1, yoyo: true, ease: 'sine.inOut', force3D: true });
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

      // 1. Mercury droplets snap into center core
      tl.to('.ms-orb', { x: 0, y: 0, duration: 0.38, ease: 'expo.in', force3D: true })
        .to('.ms-hud', { opacity: 0, duration: 0.25, ease: 'power2.in' }, '<')
        // 2. Shockwave ring pulses outward & triggers radial center-out shatter
        .to(pulseRef.current, { scale: 6, opacity: 0.5, duration: 0.45, ease: 'power3.out' }, '-=0.05')
        .to(pulseRef.current, { opacity: 0, duration: 0.2 }, '-=0.15')
        .to('.ms-stage', { scale: 0, opacity: 0, duration: 0.3, ease: 'power3.in' }, '-=0.45')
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

      {/* SVG Gooey Filter */}
      <svg className="hidden">
        <defs>
          <filter id="goo-mercury-shatter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      {/* Center Mercury Core */}
      <div className="ms-stage absolute inset-0 flex items-center justify-center">
        <div className="relative w-56 h-56 flex items-center justify-center" style={{ filter: 'url(#goo-mercury-shatter)' }}>
          <div className="w-20 h-20 rounded-full bg-white will-change-transform" />
          <div className="ms-orb ms-orb-1 absolute w-11 h-11 rounded-full bg-white will-change-transform" />
          <div className="ms-orb ms-orb-2 absolute w-10 h-10 rounded-full bg-white will-change-transform" />
          <div className="ms-orb ms-orb-3 absolute w-9 h-9 rounded-full bg-white will-change-transform" />
          <div className="ms-orb ms-orb-4 absolute w-8 h-8 rounded-full bg-white will-change-transform" />
        </div>
      </div>

      {/* Shockwave Ring */}
      <div
        ref={pulseRef}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-white/60 pointer-events-none will-change-transform"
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
