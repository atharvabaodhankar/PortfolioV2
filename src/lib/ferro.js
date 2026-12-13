import gsap from 'gsap';
import './ferro.css';

// ============================================================================
// Tunable Constants
// ============================================================================
const DEFAULT_RESTING_SIZE = 14;
const LINK_HOVER_SIZE = 38;
const LABEL_CIRCLE_SIZE = 88;

const HEADING_MIN_SIZE = 140;
const HEADING_MAX_SIZE = 240;
const HEADING_FONT_MULTIPLIER = 2.4;

const LINE_PAD_X = 14;
const LINE_PAD_Y = 6;
const LINE_BORDER_RADIUS = 10;

const MAGNETIC_RADIUS = 120;
const MAGNETIC_BALL_PULL = 0.38;
const MAGNETIC_EL_PULL = 0.22;

const MAX_STRETCH = 0.3; // Cap elongation at +30% / -15%
const VELOCITY_SENSITIVITY = 0.012;
const PRESS_SCALE = 0.82;

// Lag duration (seconds) for gsap.quickTo mapped from sp (0 = snappiest, 5 = smoothest lag)
const LAG_MAP = {
  0: 0.08,
  1: 0.14,
  2: 0.2,
  3: 0.28,
  4: 0.36,
  5: 0.45,
};

const EASE_MORPH = 'power3.out';
const EASE_SPRING = 'back.out(1.7)';
const EASE_PRESS = 'power2.out';

const MEDIA_HIDE_SELECTOR =
  'img, picture, video, canvas, [data-cursor-hide], .no-cursor';
const MEDIA_ANCESTOR_SELECTOR =
  'img, picture, video, canvas, [data-cursor-hide], .no-cursor, .work-portrait, .image-container, .tilt-card, [role="img"]';
const HEADING_SELECTOR = 'h1, h2, h3, [data-cursor="text"], .hero-hover';
const LABEL_SELECTOR = '[data-cursor="view"], [data-cursor="copy"], [data-cursor="drag"]';
const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, [role="button"], .ferro-btn, .nav-btn, .project-card, .menu, .nav-item-wrapper';

const Ferro = {
  /**
   * Ferro Mouse Follower — Awwwards-Grade Cursor System
   * @param {number} sp - Lag/smoothness level (0-5)
   * @param {string} size - Resting dot size (e.g. "14px")
   * @param {boolean} blendMode - Enable mix-blend-mode: difference
   * @param {string[]} selectors - Extra selectors for standard interactive hover
   * @returns {{ destroy: () => void, hide: () => void, show: () => void, el: HTMLElement | null }}
   */
  mouseFollower: function (sp = 2, size = '14px', blendMode = true, selectors = []) {
    const noop = { destroy: () => {}, hide: () => {}, show: () => {}, el: null };

    if (typeof window === 'undefined') return noop;
    if (!window.matchMedia('(min-width: 768px) and (pointer: fine)').matches) {
      return noop;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const restingSize = parseFloat(size) || DEFAULT_RESTING_SIZE;
    const lagDuration = LAG_MAP[sp] ?? LAG_MAP[2];

    // Remove any duplicate instances
    document
      .querySelectorAll('.ferro-mouse-follower-ball, .ferro-mouse-follower-label')
      .forEach((node) => node.remove());

    // Primary cursor ball (appended directly to document.body so mix-blend-mode works globally)
    const ball = document.createElement('div');
    ball.className = 'ferro-mouse-follower-ball';
    ball.style.mixBlendMode = blendMode ? 'difference' : 'normal';
    document.body.appendChild(ball);

    // Separate non-blended label layer for view/copy/drag states
    const labelEl = document.createElement('div');
    labelEl.className = 'ferro-mouse-follower-label';
    document.body.appendChild(labelEl);

    // State
    let isHidden = true;
    let hasMoved = false;
    let isPressed = false;
    let activeMode = 'rest'; // 'rest' | 'link' | 'heading-circle' | 'heading-line' | 'label'
    let activeTarget = null;
    let activeMagneticEl = null;
    let magneticRect = null;
    let lineSnapPos = null;

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const prevPos = { x: mouse.x, y: mouse.y };
    const currPos = { x: mouse.x, y: mouse.y };

    // Initial state: hidden until first pointer move
    gsap.set(ball, {
      xPercent: -50,
      yPercent: -50,
      width: restingSize,
      height: restingSize,
      borderRadius: '50%',
      scale: 0,
      opacity: 0,
      x: mouse.x,
      y: mouse.y,
    });

    gsap.set(labelEl, {
      xPercent: -50,
      yPercent: -50,
      scale: 0.6,
      opacity: 0,
      x: mouse.x,
      y: mouse.y,
    });

    // quickTo position setters (zero per-frame layout reads)
    const xTo = gsap.quickTo(ball, 'x', {
      duration: reducedMotion ? 0.05 : lagDuration,
      ease: 'power3.out',
      onUpdate: () => {
        currPos.x = gsap.getProperty(ball, 'x');
      },
    });
    const yTo = gsap.quickTo(ball, 'y', {
      duration: reducedMotion ? 0.05 : lagDuration,
      ease: 'power3.out',
      onUpdate: () => {
        currPos.y = gsap.getProperty(ball, 'y');
      },
    });

    const labelXTo = gsap.quickTo(labelEl, 'x', {
      duration: reducedMotion ? 0.05 : lagDuration,
      ease: 'power3.out',
    });
    const labelYTo = gsap.quickTo(labelEl, 'y', {
      duration: reducedMotion ? 0.05 : lagDuration,
      ease: 'power3.out',
    });

    // Helpers
    const isMediaOrHidden = (el) => {
      if (!el || !(el instanceof Element)) return false;
      return !!(el.matches(MEDIA_HIDE_SELECTOR) || el.closest(MEDIA_ANCESTOR_SELECTOR));
    };

    const matchesExtraSelector = (el) => {
      if (!el || !selectors || selectors.length === 0) return null;
      for (let i = 0; i < selectors.length; i++) {
        try {
          const hit = el.closest(selectors[i]);
          if (hit) return hit;
        } catch {
          // Ignore invalid selector
        }
      }
      return null;
    };

    const resolveTarget = (rawTarget) => {
      if (!rawTarget || !(rawTarget instanceof Element)) return { mode: 'rest', el: null };

      // Priority 1: Explicit labeled cursor (view / copy / drag)
      const labelTarget = rawTarget.closest(LABEL_SELECTOR);
      if (labelTarget) {
        return { mode: 'label', el: labelTarget };
      }

      // Priority 2: Heading / text takeover
      const headingTarget = rawTarget.closest(HEADING_SELECTOR);
      if (headingTarget) {
        const shape = headingTarget.getAttribute('data-cursor-shape') || 'circle';
        return {
          mode: shape === 'line' ? 'heading-line' : 'heading-circle',
          el: headingTarget,
        };
      }

      // Priority 3: Standard interactive links/buttons or user selectors
      const interactiveTarget =
        rawTarget.closest(INTERACTIVE_SELECTOR) || matchesExtraSelector(rawTarget);
      if (interactiveTarget) {
        return { mode: 'link', el: interactiveTarget };
      }

      return { mode: 'rest', el: null };
    };

    const showLabel = (text) => {
      if (reducedMotion) return;
      labelEl.textContent = text;
      gsap.to(labelEl, {
        opacity: 1,
        scale: 1,
        duration: 0.25,
        ease: EASE_MORPH,
        overwrite: 'auto',
      });
    };

    const hideLabel = () => {
      gsap.to(labelEl, {
        opacity: 0,
        scale: 0.6,
        duration: 0.18,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const applyState = (mode, el) => {
      activeMode = mode;
      activeTarget = el;
      lineSnapPos = null;

      if (reducedMotion) {
        hideLabel();
        gsap.to(ball, {
          width: mode === 'rest' ? restingSize : LINK_HOVER_SIZE,
          height: mode === 'rest' ? restingSize : LINK_HOVER_SIZE,
          borderRadius: '50%',
          scale: isPressed ? PRESS_SCALE : 1,
          opacity: 1,
          duration: 0.15,
          overwrite: 'auto',
        });
        return;
      }

      if (mode === 'label' && el) {
        const cursorType = el.getAttribute('data-cursor') || 'view';
        const customText = el.getAttribute('data-cursor-label') || cursorType.toUpperCase();
        showLabel(customText);
        gsap.to(ball, {
          width: LABEL_CIRCLE_SIZE,
          height: LABEL_CIRCLE_SIZE,
          borderRadius: '50%',
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          scale: isPressed ? PRESS_SCALE : 1,
          opacity: 1,
          duration: 0.35,
          ease: EASE_MORPH,
          overwrite: 'auto',
        });
        return;
      }

      hideLabel();

      if (mode === 'heading-line' && el) {
        const rect = el.getBoundingClientRect();
        lineSnapPos = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
        xTo(lineSnapPos.x);
        yTo(lineSnapPos.y);

        gsap.to(ball, {
          width: rect.width + LINE_PAD_X * 2,
          height: rect.height + LINE_PAD_Y * 2,
          borderRadius: LINE_BORDER_RADIUS,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          scale: isPressed ? PRESS_SCALE : 1,
          opacity: 1,
          duration: 0.38,
          ease: EASE_MORPH,
          overwrite: 'auto',
        });
        return;
      }

      if (mode === 'heading-circle' && el) {
        const fontSize = parseFloat(window.getComputedStyle(el).fontSize) || 48;
        const targetSize = Math.min(
          HEADING_MAX_SIZE,
          Math.max(HEADING_MIN_SIZE, Math.round(fontSize * HEADING_FONT_MULTIPLIER))
        );
        gsap.to(ball, {
          width: targetSize,
          height: targetSize,
          borderRadius: '50%',
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          scale: isPressed ? PRESS_SCALE : 1,
          opacity: 1,
          duration: 0.42,
          ease: EASE_MORPH,
          overwrite: 'auto',
        });
        return;
      }

      if (mode === 'link') {
        gsap.to(ball, {
          width: LINK_HOVER_SIZE,
          height: LINK_HOVER_SIZE,
          borderRadius: '50%',
          scale: isPressed ? PRESS_SCALE : 1,
          opacity: 1,
          duration: 0.3,
          ease: EASE_MORPH,
          overwrite: 'auto',
        });
        return;
      }

      // Default resting dot
      gsap.to(ball, {
        width: restingSize,
        height: restingSize,
        borderRadius: '50%',
        scale: isPressed ? PRESS_SCALE : 1,
        opacity: 1,
        duration: 0.3,
        ease: EASE_MORPH,
        overwrite: 'auto',
      });
    };

    const releaseMagnetic = () => {
      if (!activeMagneticEl) return;
      gsap.to(activeMagneticEl, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: EASE_SPRING,
        overwrite: 'auto',
      });
      activeMagneticEl = null;
      magneticRect = null;
    };

    // Event Handlers (delegated)
    const onMouseMove = (e) => {
      if (!hasMoved) {
        hasMoved = true;
        prevPos.x = currPos.x = e.clientX;
        prevPos.y = currPos.y = e.clientY;
        gsap.set([ball, labelEl], { x: e.clientX, y: e.clientY });
      }

      mouse.x = e.clientX;
      mouse.y = e.clientY;

      if (isMediaOrHidden(e.target)) {
        if (!isHidden) {
          isHidden = true;
          hideLabel();
          gsap.to(ball, {
            scale: 0,
            opacity: 0,
            duration: 0.18,
            ease: EASE_PRESS,
            overwrite: 'auto',
          });
        }
        return;
      }

      if (isHidden) {
        isHidden = false;
        gsap.to(ball, {
          scale: isPressed ? PRESS_SCALE : 1,
          opacity: 1,
          duration: 0.22,
          ease: EASE_MORPH,
          overwrite: 'auto',
        });
      }

      // Magnetic pull calculation (uses cached bounding rect from mouseover)
      let targetX = mouse.x;
      let targetY = mouse.y;

      if (!reducedMotion && activeMagneticEl && magneticRect) {
        const cx = magneticRect.left + magneticRect.width / 2;
        const cy = magneticRect.top + magneticRect.height / 2;
        const dx = mouse.x - cx;
        const dy = mouse.y - cy;
        const dist = Math.hypot(dx, dy);

        if (dist < MAGNETIC_RADIUS) {
          targetX = mouse.x - dx * MAGNETIC_BALL_PULL;
          targetY = mouse.y - dy * MAGNETIC_BALL_PULL;
          gsap.to(activeMagneticEl, {
            x: dx * MAGNETIC_EL_PULL,
            y: dy * MAGNETIC_EL_PULL,
            duration: 0.3,
            ease: EASE_MORPH,
            overwrite: 'auto',
          });
        }
      }

      if (activeMode === 'heading-line' && lineSnapPos) {
        xTo(lineSnapPos.x);
        yTo(lineSnapPos.y);
      } else {
        xTo(targetX);
        yTo(targetY);
      }
      labelXTo(targetX);
      labelYTo(targetY);
    };

    const onMouseOver = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      // Magnetic element tracking
      const magEl = target.closest('[data-magnetic]');
      if (magEl !== activeMagneticEl) {
        releaseMagnetic();
        if (magEl && !reducedMotion) {
          activeMagneticEl = magEl;
          magneticRect = magEl.getBoundingClientRect();
        }
      }

      if (isMediaOrHidden(target)) {
        if (!isHidden) {
          isHidden = true;
          hideLabel();
          gsap.to(ball, { scale: 0, opacity: 0, duration: 0.18, overwrite: 'auto' });
        }
        return;
      }

      const { mode, el } = resolveTarget(target);
      if (mode !== activeMode || el !== activeTarget) {
        applyState(mode, el);
      }
    };

    const onMouseOut = (e) => {
      const related = e.relatedTarget;
      if (activeMagneticEl && (!related || !activeMagneticEl.contains(related))) {
        releaseMagnetic();
      }
      if (!related) return;
      const { mode, el } = resolveTarget(related);
      if (mode !== activeMode || el !== activeTarget) {
        applyState(mode, el);
      }
    };

    const onMouseDown = () => {
      isPressed = true;
      if (!isHidden) {
        gsap.to(ball, {
          scale: PRESS_SCALE,
          duration: 0.14,
          ease: EASE_PRESS,
          overwrite: 'auto',
        });
      }
    };

    const onMouseUp = () => {
      isPressed = false;
      if (!isHidden) {
        gsap.to(ball, {
          scale: 1,
          duration: 0.35,
          ease: reducedMotion ? EASE_PRESS : EASE_SPRING,
          overwrite: 'auto',
        });
      }
    };

    const onMouseLeaveWindow = () => {
      isHidden = true;
      hideLabel();
      releaseMagnetic();
      gsap.to(ball, { scale: 0, opacity: 0, duration: 0.2, ease: EASE_PRESS, overwrite: 'auto' });
    };

    const onMouseEnterWindow = () => {
      if (hasMoved) {
        isHidden = false;
        gsap.to(ball, {
          scale: isPressed ? PRESS_SCALE : 1,
          opacity: 1,
          duration: 0.25,
          ease: EASE_MORPH,
          overwrite: 'auto',
        });
      }
    };

    // Velocity-based squash & stretch ticker (only active in free-moving dot/link modes)
    const tickerFunc = () => {
      if (reducedMotion || isHidden) return;

      const vx = currPos.x - prevPos.x;
      const vy = currPos.y - prevPos.y;
      prevPos.x = currPos.x;
      prevPos.y = currPos.y;

      const canStretch = activeMode === 'rest' || activeMode === 'link';
      if (!canStretch) return;

      const speedPx = Math.hypot(vx, vy);
      if (speedPx > 0.35) {
        const stretch = Math.min(speedPx * VELOCITY_SENSITIVITY, MAX_STRETCH);
        const angle = (Math.atan2(vy, vx) * 180) / Math.PI;
        gsap.set(ball, {
          scaleX: 1 + stretch,
          scaleY: 1 - stretch * 0.45,
          rotation: angle,
        });
      } else {
        gsap.set(ball, {
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
        });
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseover', onMouseOver, { passive: true });
    document.addEventListener('mouseout', onMouseOut, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeaveWindow);
    document.documentElement.addEventListener('mouseenter', onMouseEnterWindow);
    gsap.ticker.add(tickerFunc);

    return {
      el: ball,
      hide: () => {
        isHidden = true;
        hideLabel();
        gsap.to(ball, { scale: 0, opacity: 0, duration: 0.18, overwrite: 'auto' });
      },
      show: () => {
        isHidden = false;
        gsap.to(ball, {
          scale: isPressed ? PRESS_SCALE : 1,
          opacity: 1,
          duration: 0.22,
          overwrite: 'auto',
        });
      },
      destroy: () => {
        window.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseover', onMouseOver);
        document.removeEventListener('mouseout', onMouseOut);
        window.removeEventListener('mousedown', onMouseDown);
        window.removeEventListener('mouseup', onMouseUp);
        document.documentElement.removeEventListener('mouseleave', onMouseLeaveWindow);
        document.documentElement.removeEventListener('mouseenter', onMouseEnterWindow);
        gsap.ticker.remove(tickerFunc);
        releaseMagnetic();
        if (ball.parentNode) ball.parentNode.removeChild(ball);
        if (labelEl.parentNode) labelEl.parentNode.removeChild(labelEl);
      },
    };
  },
};

export default Ferro;
