import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './Cursor.css';

/*
 * Custom cursor (desktop, fine pointer only).
 *
 * The cursor reacts to markup, so components opt in with attributes:
 *   data-cursor="text"        large circle sized from the element's font size
 *   data-cursor="view|copy"   circle with a label (override with data-cursor-label)
 *   data-cursor-hide          hide the cursor over this element
 * Headings (h1-h3), links and buttons get sensible defaults without attributes.
 */

const REST_SIZE = 14;
const LINK_SIZE = 38;
const LABEL_SIZE = 88;
const HEADING_MIN = 140;
const HEADING_MAX = 240;
const HEADING_FONT_RATIO = 2.4;
const LAG = 0.2;
const PRESS_SCALE = 0.82;
const MAX_STRETCH = 0.3;
const STRETCH_PER_PX = 0.012;

const HIDE_SELECTOR =
  'img, picture, video, canvas, [role="img"], [data-cursor-hide], .work-portrait, .image-container, .tilt-card';
const LABEL_SELECTOR = '[data-cursor="view"], [data-cursor="copy"]';
const HEADING_SELECTOR = 'h1, h2, h3, [data-cursor="text"], .hero-hover';
const LINK_SELECTOR =
  'a, button, input, select, textarea, [role="button"], .menu, .nav-item-wrapper, .project-card';

const resolveMode = (target) => {
  if (!(target instanceof Element)) return { mode: 'rest' };
  if (target.closest(HIDE_SELECTOR)) return { mode: 'hidden' };

  const label = target.closest(LABEL_SELECTOR);
  if (label) {
    return {
      mode: 'label',
      el: label,
      text: label.getAttribute('data-cursor-label') || label.getAttribute('data-cursor').toUpperCase(),
    };
  }

  const heading = target.closest(HEADING_SELECTOR);
  if (heading) return { mode: 'heading', el: heading };

  const link = target.closest(LINK_SELECTOR);
  if (link) return { mode: 'link', el: link };

  return { mode: 'rest' };
};

const sizeFor = ({ mode, el }) => {
  if (mode === 'label') return LABEL_SIZE;
  if (mode === 'link') return LINK_SIZE;
  if (mode === 'heading') {
    const fontSize = parseFloat(getComputedStyle(el).fontSize) || 48;
    return Math.min(HEADING_MAX, Math.max(HEADING_MIN, Math.round(fontSize * HEADING_FONT_RATIO)));
  }
  return REST_SIZE;
};

const Cursor = () => {
  const ballRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const ball = ballRef.current;
    const label = labelRef.current;
    if (!ball || !label) return;
    if (!window.matchMedia('(min-width: 768px) and (pointer: fine)').matches) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lag = reducedMotion ? 0.05 : LAG;

    let current = { mode: 'rest' };
    let visible = false;
    let pressed = false;
    const last = { x: 0, y: 0 };

    gsap.set([ball, label], { xPercent: -50, yPercent: -50, opacity: 0 });
    gsap.set(ball, { width: REST_SIZE, height: REST_SIZE, scale: 0 });
    gsap.set(label, { scale: 0.6 });

    const xTo = gsap.quickTo([ball, label], 'x', { duration: lag, ease: 'power3.out' });
    const yTo = gsap.quickTo([ball, label], 'y', { duration: lag, ease: 'power3.out' });

    const restScale = () => (pressed ? PRESS_SCALE : 1);

    const setVisible = (next) => {
      if (visible === next) return;
      visible = next;
      gsap.to(ball, {
        scale: next ? restScale() : 0,
        opacity: next ? 1 : 0,
        duration: next ? 0.22 : 0.18,
        ease: 'power3.out',
        overwrite: 'auto',
      });
      if (!next) hideLabel();
    };

    const showLabel = (text) => {
      label.textContent = text;
      gsap.to(label, { opacity: 1, scale: 1, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    };

    const hideLabel = () => {
      gsap.to(label, { opacity: 0, scale: 0.6, duration: 0.18, ease: 'power2.out', overwrite: 'auto' });
    };

    const applyMode = (next) => {
      if (next.mode === current.mode && next.el === current.el) return;
      current = next;

      if (next.mode === 'hidden') {
        setVisible(false);
        return;
      }
      setVisible(true);

      if (next.mode === 'label' && !reducedMotion) showLabel(next.text);
      else hideLabel();

      const size = reducedMotion && next.mode !== 'rest' ? LINK_SIZE : sizeFor(next);
      gsap.to(ball, {
        width: size,
        height: size,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        duration: reducedMotion ? 0.15 : 0.35,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    const onMove = (e) => {
      if (!visible && current.mode !== 'hidden') {
        // First move (or re-entry): jump into place instead of sliding in from a corner.
        gsap.set([ball, label], { x: e.clientX, y: e.clientY });
        last.x = e.clientX;
        last.y = e.clientY;
        setVisible(true);
      }
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const onOver = (e) => applyMode(resolveMode(e.target));

    const onDown = () => {
      pressed = true;
      if (visible) gsap.to(ball, { scale: PRESS_SCALE, duration: 0.14, ease: 'power2.out', overwrite: 'auto' });
    };

    const onUp = () => {
      pressed = false;
      if (visible) {
        gsap.to(ball, {
          scale: 1,
          duration: 0.35,
          ease: reducedMotion ? 'power2.out' : 'back.out(1.7)',
          overwrite: 'auto',
        });
      }
    };

    const onLeaveWindow = () => setVisible(false);

    // Squash and stretch along the direction of travel while the cursor is small.
    const onTick = () => {
      if (reducedMotion || !visible) return;
      const x = gsap.getProperty(ball, 'x');
      const y = gsap.getProperty(ball, 'y');
      const vx = x - last.x;
      const vy = y - last.y;
      last.x = x;
      last.y = y;

      if (current.mode !== 'rest' && current.mode !== 'link') return;
      const speed = Math.hypot(vx, vy);
      if (speed > 0.35) {
        const stretch = Math.min(speed * STRETCH_PER_PX, MAX_STRETCH);
        gsap.set(ball, {
          scaleX: 1 + stretch,
          scaleY: 1 - stretch * 0.45,
          rotation: (Math.atan2(vy, vx) * 180) / Math.PI,
        });
      } else {
        gsap.set(ball, { scaleX: 1, scaleY: 1, rotation: 0 });
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeaveWindow);
    gsap.ticker.add(onTick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeaveWindow);
      gsap.ticker.remove(onTick);
      gsap.killTweensOf([ball, label]);
    };
  }, []);

  return (
    <>
      <div ref={ballRef} className="cursor-ball" aria-hidden="true" />
      <div ref={labelRef} className="cursor-label" aria-hidden="true" />
    </>
  );
};

export default Cursor;
