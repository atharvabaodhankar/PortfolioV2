import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useLocation } from 'react-router-dom';
import { useTransition } from '../context/TransitionContext';
import useFontsReady from '../hooks/useFontsReady';
import { EMAIL, SOCIALS } from '../lib/contact';
import homeImg from '../assets/imgs/menu-home.webp';
import aboutImg from '../assets/imgs/menu-about.webp';
import contactImg from '../assets/imgs/menu-contact.webp';
import './Navbar.css';

gsap.registerPlugin(useGSAP);

/*
 * Menu — a forme of wood type. Four words are locked up edge to edge, each inked across the whole
 * sheet. The chosen one is set tall and narrow, which makes room for a print beside it (below it on
 * upright screens), while the others are squeezed flat. Mouse: hover. Keyboard: focus. Touch: tap
 * to go, or slide a finger over the words to look first.
 */

// Hashes are section ids on the home page
const ITEMS = [
  { word: 'HOME', label: 'Home', href: '/', prints: [homeImg], focus: '70% 45%' },
  { word: 'ABOUT', label: 'About', href: '/#aboutme', prints: [aboutImg], focus: '50% 22%' },
  {
    word: 'PROJECTS',
    label: 'Projects',
    href: '/projects',
    prints: ['polystudi', 'rovel', 'plugmail', 'roadtochain'].map((s) => `/shots/${s}.webp`),
    focus: '50% 30%',
  },
  { word: 'CONTACT', label: 'Contact', href: '/#work', prints: [contactImg], focus: '50% 36%' },
];

const MOVE = { duration: 0.85, ease: 'expo.out', overwrite: 'auto' };
const FLIP_MS = 1100; // how long each project print stays up
const TOUCH_BEAT = 320; // lets a tapped word stretch before the menu leaves

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Ink width and cap height of a word, in ems, from the top left of a line box with line-height 1.
    Height comes from a flat letter, so the tail of the R does not shrink its whole word. */
const inkOf = (ctx, word) => {
  const m = ctx.measureText(word);
  const cap = ctx.measureText('H').actualBoundingBoxAscent;
  const em = 200;
  const baseline = (em + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
  return {
    left: -m.actualBoundingBoxLeft / em,
    top: (baseline - cap) / em,
    width: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / em,
    height: cap / em,
  };
};

/** Where every band starts, and how big its word and print are, when `active` is the open one. */
const lockUp = (width, height, active) => {
  const upright = height > width * 0.95;
  const gap = Math.max(8, Math.min(20, height * 0.022));
  const room = height - gap * (ITEMS.length - 1);
  const open = room * (upright ? 0.52 : 0.49);
  const rest = (room - open) / (ITEMS.length - 1);
  const word = upright
    ? { w: width, h: Math.max(rest, open * 0.4) }
    : { w: width * 0.6 - gap, h: open };
  const print = upright
    ? { x: 0, y: word.h + gap, w: width, h: open - word.h - gap }
    : { x: width * 0.6, y: 0, w: width * 0.4, h: open };
  const shut = upright ? 'inset(0% 0% 100% 0%)' : `inset(0% 0% ${100 - (rest / open) * 100}% 100%)`;

  let top = 0;
  return ITEMS.map((_, i) => {
    const on = i === active;
    const band = { top, on, print, shut, w: on ? word.w : width, h: on ? word.h : rest };
    top += (on ? open : rest) + gap;
    return band;
  });
};

const sectionInView = (pathname) => {
  if (pathname.startsWith('/projects')) return 2;
  const middle = window.innerHeight / 2;
  const holds = (id) => {
    const r = document.getElementById(id)?.getBoundingClientRect();
    return r && r.top < middle && r.bottom > middle;
  };
  if (holds('aboutme')) return 1;
  if (holds('projects')) return 2;
  if (holds('work')) return 3;
  return 0;
};

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState(0);
  const [inked, setInked] = useState(false); // prints are only downloaded once the menu is wanted
  const [flip, setFlip] = useState(0);

  const rootRef = useRef(null);
  const sheetRef = useRef(null);
  const listRef = useRef(null);
  const buttonRef = useRef(null);
  const tl = useRef(null);
  const ink = useRef(null);
  const bands = useRef([]);
  const leaving = useRef(null);

  const fontsReady = useFontsReady();
  const { pathname } = useLocation();
  const { startTransition } = useTransition();

  /* Type setting */

  const set = useCallback((index, animate) => {
    const list = listRef.current;
    if (!list || !ink.current) return;
    const { clientWidth: width, clientHeight: height } = list;
    const move = animate && !prefersReduced() ? MOVE : { duration: 0, overwrite: 'auto' };
    bands.current = lockUp(width, height, index);
    bands.current.forEach((band, i) => {
      const li = list.children[i];
      const size = width / ink.current[i].width; // font size at which the word spans the sheet
      const word = li.querySelector('.menu-word');
      const print = li.querySelector('.menu-print');
      const sx = band.w / width;
      const sy = band.h / (ink.current[i].height * size);
      word.style.fontSize = `${size}px`;
      Object.assign(print.style, {
        left: `${band.print.x}px`,
        top: `${band.print.y}px`,
        width: `${band.print.w}px`,
        height: `${band.print.h}px`,
      });
      gsap.to(li, { y: band.top, ...move });
      gsap.to(word, {
        x: -ink.current[i].left * size * sx,
        y: -ink.current[i].top * size * sy,
        scaleX: sx,
        scaleY: sy,
        ...move,
      });
      gsap.to(print, { clipPath: band.on ? 'inset(0% 0% 0% 0%)' : band.shut, ...move });
    });
  }, []);

  const activeRef = useRef(0);
  useLayoutEffect(() => {
    activeRef.current = active;
    set(active, true);
  }, [active, set]);

  useEffect(() => {
    const measure = () => {
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.font = '600 200px ArsenicaDemibold, "Bodoni Moda", serif';
      ink.current = ITEMS.map(({ word }) => inkOf(ctx, word));
      set(activeRef.current, false);
    };
    measure();
    const watch = new ResizeObserver(() => set(activeRef.current, false));
    watch.observe(listRef.current);
    return () => watch.disconnect();
  }, [fontsReady, set]);

  /* Opening and closing: one timeline played forwards or backwards, so it can be interrupted anywhere */

  useGSAP(
    () => {
      const sheet = sheetRef.current;
      const hide = () => gsap.set(sheet, { visibility: 'hidden' });
      tl.current = gsap.timeline({ paused: true, onReverseComplete: hide });
      if (prefersReduced()) {
        tl.current.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' });
        return;
      }
      tl.current
        .fromTo(
          sheet,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'expo.inOut' }
        )
        .fromTo(
          '.menu-rise',
          { scaleY: 0 },
          { scaleY: 1, duration: 0.8, ease: 'expo.out', stagger: 0.07 },
          0.32
        )
        .fromTo(
          '.menu-print-in',
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.out' },
          0.6
        )
        .fromTo('.menu-foot', { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'none' }, 0.75);
    },
    { scope: rootRef }
  );

  useEffect(() => {
    const line = tl.current;
    if (!open) {
      if (line.progress() === 0) gsap.set(sheetRef.current, { visibility: 'hidden' });
      else line.timeScale(1.7).reverse();
      return undefined;
    }

    const html = document.documentElement;
    const root = rootRef.current;
    const button = buttonRef.current;
    gsap.set(sheetRef.current, { visibility: 'visible' });
    line.timeScale(1).play();

    // Hold the page still, keeping the width the scrollbar took
    html.style.setProperty('--menu-scrollbar', `${window.innerWidth - html.clientWidth}px`);
    html.classList.add('menu-open');
    window.lenis?.stop();
    const others = [...root.parentElement.children].filter((el) => el !== root && !el.inert);
    others.forEach((el) => {
      el.inert = true;
    });
    listRef.current.querySelectorAll('a')[activeRef.current]?.focus({ preventScroll: true });

    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key !== 'Tab') return;
      const stops = [...root.querySelectorAll('a, button')];
      const first = stops[0];
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || !root.contains(at))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (at === last || !root.contains(at))) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      html.classList.remove('menu-open');
      html.style.removeProperty('--menu-scrollbar');
      others.forEach((el) => {
        el.inert = false;
      });
      window.lenis?.start();
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => () => clearTimeout(leaving.current), []);

  // Leaf through the project prints while that word is open
  const flipping = open && ITEMS[active].prints.length > 1;
  useEffect(() => {
    if (!flipping || prefersReduced()) return undefined;
    const id = setInterval(() => setFlip((n) => n + 1), FLIP_MS);
    return () => clearInterval(id);
  }, [flipping]);

  /* The bar leaves on the way down and comes back on the way up */

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y <= 0) setHidden(false);
      else if (Math.abs(y - last) < 2) return;
      else setHidden(y > last);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Going places */

  const toggle = () => {
    clearTimeout(leaving.current);
    if (!open) {
      setInked(true);
      setActive(sectionInView(pathname));
    }
    setOpen(!open);
  };

  const go = (href) => {
    const [path, id] = href.split('#');
    window.lenis?.start(); // a stopped Lenis ignores scrollTo
    if (path !== pathname) {
      startTransition(href);
      // The curtain needs a moment to cover the screen; the menu stays up behind it until then
      leaving.current = setTimeout(() => setOpen(false), 700);
      return;
    }
    setOpen(false);
    leaving.current = setTimeout(() => {
      const still = prefersReduced();
      window.lenis?.scrollTo(id ? `#${id}` : 0, still ? { immediate: true } : { duration: 1.6 });
    }, 60);
  };

  const follow = (e, href) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    clearTimeout(leaving.current);
    const touched = open && e.nativeEvent.pointerType === 'touch' && !prefersReduced();
    if (touched) leaving.current = setTimeout(() => go(href), TOUCH_BEAT);
    else go(href);
  };

  const onSlide = (e) => {
    if (e.pointerType === 'mouse') return;
    const y = e.clientY - listRef.current.getBoundingClientRect().top;
    const index = bands.current.findLastIndex((band) => y >= band.top);
    if (index >= 0) setActive(index);
  };

  return (
    <header ref={rootRef} className={`site-head${open ? ' is-open' : ''}`}>
      <div className={`site-bar${hidden && !open ? ' is-away' : ''}`}>
        <a
          href="/"
          className="site-logo font-arsenica"
          aria-label="Atharva, home page"
          onClick={(e) => follow(e, '/')}
        >
          ATHARVA
        </a>
        <button
          ref={buttonRef}
          type="button"
          className="site-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="site-menu"
          data-cursor-hide={open ? '' : undefined}
          onClick={toggle}
          onPointerEnter={() => setInked(true)}
          onFocus={() => setHidden(false)}
        >
          <span className="site-toggle-words" aria-hidden="true">
            <span>Menu</span>
            <span>Close</span>
          </span>
        </button>
      </div>

      <div ref={sheetRef} id="site-menu" className="menu-sheet" data-lenis-prevent data-cursor-hide>
        <nav aria-label="Main" className="menu-forme">
          <ul ref={listRef} onPointerDown={onSlide} onPointerMove={onSlide}>
            {ITEMS.map(({ word, label, href, prints, focus }, i) => (
              <li key={href}>
                <a
                  href={href}
                  aria-label={label}
                  aria-current={href === pathname ? 'page' : undefined}
                  draggable={false}
                  onClick={(e) => follow(e, href)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                  onPointerMove={(e) => e.pointerType === 'mouse' && setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span className="menu-rise">
                    <span className="menu-word font-arsenica" aria-hidden="true">
                      {word}
                    </span>
                  </span>
                </a>
                <div className="menu-print" aria-hidden="true">
                  <div className="menu-print-in">
                    {inked &&
                      prints.map((src, n) => (
                        <img
                          key={src}
                          src={src}
                          alt=""
                          style={{ objectPosition: focus }}
                          className={n === flip % prints.length ? 'is-up' : undefined}
                        />
                      ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </nav>

        <div className="menu-foot">
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <div>
            {SOCIALS.map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
