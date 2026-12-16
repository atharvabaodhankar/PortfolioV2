import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import gsap from 'gsap';

const TransitionContext = createContext(null);

const getDestinationLabel = (to) => {
  if (!to || to === '/') return 'Home';
  const clean = to.split('#')[0].split('?')[0].replace(/\/+$/, '');
  if (clean === '/projects') return 'Projects';
  const last = clean.split('/').filter(Boolean).pop() || 'Home';
  return last
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

export const TransitionProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [destinationTitle, setDestinationTitle] = useState('');

  const tl = useRef(null);
  const busy = useRef(false);
  const queued = useRef(null);
  const latest = useRef(null);
  const overlayRef = useRef(null);
  const titleRef = useRef(null);

  const startTransition = useCallback(
    (to) => {
      if (location.pathname === to) return;
      // A click during a running curtain is remembered, then played when it clears
      if (busy.current) {
        queued.current = to;
        return;
      }

      const overlay = overlayRef.current;
      const titleEl = titleRef.current;
      if (!overlay) {
        navigate(to);
        return;
      }

      if (tl.current) tl.current.kill();
      busy.current = true;
      setIsTransitioning(true);
      setDestinationTitle(getDestinationLabel(to));

      gsap.set(overlay, {
        clipPath: 'inset(100% 0% 0% 0%)',
        pointerEvents: 'auto',
      });
      if (titleEl) {
        gsap.set(titleEl, { yPercent: 115, opacity: 0 });
      }

      tl.current = gsap.timeline({
        onComplete: () => {
          busy.current = false;
          setIsTransitioning(false);
          if (overlayRef.current) {
            gsap.set(overlayRef.current, {
              clipPath: 'inset(100% 0% 0% 0%)',
              pointerEvents: 'none',
            });
          }
          const next = queued.current;
          queued.current = null;
          if (next && latest.current) setTimeout(() => latest.current(next), 0);
        },
      });

      tl.current
        // 1. Curtain wipes up from bottom + destination title rises in Arsenica
        .to(overlay, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.6,
          ease: 'power4.inOut',
        })
        .to(
          titleEl,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.45,
            ease: 'power3.out',
          },
          '-=0.25'
        )
        // 2. Navigate while covered
        .call(() => {
          navigate(to);
          if (window.lenis) {
            window.lenis.scrollTo(0, { immediate: true });
          } else {
            window.scrollTo(0, 0);
          }
        })
        // 3. Brief editorial hold
        .to({}, { duration: 0.2 })
        // 4. Title exits upward + curtain wipes off the top
        .to(titleEl, {
          yPercent: -115,
          opacity: 0,
          duration: 0.35,
          ease: 'power3.in',
        })
        .to(
          overlay,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
            duration: 0.65,
            ease: 'power4.inOut',
            pointerEvents: 'none',
          },
          '-=0.15'
        );
    },
    [navigate, location]
  );
  useEffect(() => {
    latest.current = startTransition;
  }, [startTransition]);

  return (
    <TransitionContext.Provider
      value={{ startTransition, overlayRef, titleRef, destinationTitle, isTransitioning }}
    >
      {children}
    </TransitionContext.Provider>
  );
};

export const useTransition = () => useContext(TransitionContext);
