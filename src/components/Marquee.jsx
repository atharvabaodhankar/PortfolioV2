import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import arrowImg from '../assets/arrow.svg';

gsap.registerPlugin(ScrollTrigger);

const Marquee = () => {
  const marqueeRef = useRef(null);
  const trackRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      let currentScroll = window.scrollY;
      let isScrollingDown = true;

      const tween = gsap.to('.marquee_part', {
        xPercent: -100,
        repeat: -1,
        duration: 50,
        ease: 'none',
      });
      // Start mid-stream with plenty of backward headroom so reversing on scroll-up never hits 0
      tween.totalTime(tween.duration() * 1000);

      // Velocity-based skew on the marquee track
      const skewTo = gsap.quickTo(trackRef.current, 'skewX', {
        duration: 0.35,
        ease: 'power3.out',
      });

      let settleTimer;
      const st = ScrollTrigger.create({
        onUpdate: (self) => {
          const vel = self.getVelocity();
          const skew = gsap.utils.clamp(-10, 10, vel / 220);
          skewTo(skew);

          clearTimeout(settleTimer);
          settleTimer = setTimeout(() => skewTo(0), 120);
        },
      });

      const handleScroll = () => {
        const newScroll = window.scrollY;
        isScrollingDown = newScroll >= currentScroll;

        gsap.to(tween, {
          timeScale: isScrollingDown ? 1 : -1,
          overwrite: true,
        });

        gsap.to('.arrow', {
          rotate: isScrollingDown ? 180 : 0,
          duration: 0.6,
          overwrite: true,
          ease: 'power2.out',
        });

        currentScroll = newScroll;
      };

      window.addEventListener('scroll', handleScroll, { passive: true });

      return () => {
        clearTimeout(settleTimer);
        st.kill();
        window.removeEventListener('scroll', handleScroll);
      };
    }, marqueeRef);

    return () => ctx.revert();
  }, []);

  const quotes = [
    'Design is Intelligence Made Visible',
    'Trust in Code',
    'Scalable Systems Architecture',
    'Crafting Digital Experiences',
    'Designing for Decentralization',
    'Systems Built to Endure',
    'Simplicity is the Ultimate Sophistication',
    'Engineering with Intent',
  ];

  return (
    <section
      id="marquee"
      ref={marqueeRef}
      className="relative bg-white text-black/85 py-12 mt-20 font-semibold text-[4rem] uppercase overflow-hidden select-none"
    >
      <div ref={trackRef} className="marquee_inner flex w-fit whitespace-nowrap will-change-transform">
        {[0, 1].map((partKey) => (
          <div
            key={partKey}
            aria-hidden={partKey === 1}
            className="marquee_part flex items-center flex-shrink-0"
          >
            {quotes.map((quote, i) => {
              const isOutlined = i % 2 === 1;
              return (
                <div key={i} className="flex items-center">
                  <span
                    className={`font-arsenica px-9 ${
                      isOutlined ? 'text-transparent' : 'text-[#0A0A0B]/85'
                    }`}
                    style={
                      isOutlined
                        ? { WebkitTextStroke: '1.25px rgba(10, 10, 11, 0.65)' }
                        : undefined
                    }
                  >
                    {quote}
                  </span>
                  <div className="arrow w-24 h-24 ml-2 mr-6 transition-transform">
                    <img src={arrowImg} alt="-> " className="w-full h-full object-contain invert" />
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
};

export default Marquee;
