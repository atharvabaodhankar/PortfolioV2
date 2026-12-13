import React from 'react';
import { useTransition } from '../context/TransitionContext';

const TransitionOverlay = () => {
  const { overlayRef, titleRef, destinationTitle } = useTransition();

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="transition-overlay fixed inset-0 w-full h-full bg-[#0A0A0B] text-[#F5F5F0] flex items-center justify-center pointer-events-none z-[9998] will-change-transform select-none"
      style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
    >
      {/* Subtle Noise Texture */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Destination Page Name in Arsenica */}
      <div className="relative z-10 overflow-hidden px-6 text-center">
        <p
          ref={titleRef}
          className="font-arsenica text-[clamp(2.5rem,7vw,6.5rem)] leading-none tracking-tight text-[#F5F5F0] will-change-transform"
        >
          {destinationTitle}
        </p>
      </div>
    </div>
  );
};

export default TransitionOverlay;
