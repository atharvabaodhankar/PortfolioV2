import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import { X } from 'lucide-react';
import useFontsReady from '../hooks/useFontsReady';
import { createRosette } from '../lib/rosette';
import { refreshInOrder } from '../lib/scrollOrder';
import './Certifications.css';

import cloudPracImg from '../assets/imgs/aws-cloud-practitioner.jpg';
import aiPracImg from '../assets/imgs/aws-ai-practitioner.jpg';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/*
 * Verified Proofs — the certificates treated like banknotes. A page-wide engraving drawn from each
 * credential ID winds itself down into a seal on the corner of the certificate, then a circle of
 * light passes over it and shows the security print inside the paper. With a mouse, the visitor
 * holds the light. Nothing pins.
 */

const CERTS = [
  {
    id: 'cloud-practitioner',
    title: 'AWS Certified Cloud Practitioner',
    code: 'CLF-C02',
    issued: 'September 2026',
    expires: 'September 2029',
    credentialId: 'c6fb527afe4f47ceb5617fda9e40f2df',
    credlyUrl: 'https://www.credly.com/badges/75af1cbd-0f22-451c-9c2b-ba7c12f70a11/linked_in_profile',
    image: cloudPracImg,
    summary: 'Core AWS services, shared security and what running in the cloud really costs.',
  },
  {
    id: 'ai-practitioner',
    title: 'AWS Certified AI Practitioner',
    code: 'AIF-C01',
    issued: 'August 2026',
    expires: 'August 2029',
    credentialId: '2cd8c2becfb045fea5200e98794bca75',
    credlyUrl: 'https://www.credly.com/badges/653ef4ab-08b4-4989-bc11-86636a61288a/linked_in_profile',
    image: aiPracImg,
    summary: 'Generative AI, choosing and testing foundation models, guardrails and Amazon Bedrock.',
  },
];

const INK = '#d9381e';
const REDUCED = '(prefers-reduced-motion: reduce)';

// Size a canvas to its box and hand back a context that draws in CSS pixels
const fit = (canvas, width, height) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.strokeStyle = INK;
  return ctx;
};

function Proof({ cert, onOpen }) {
  const rowRef = useRef(null);
  const noteRef = useRef(null);
  const engravingRef = useRef(null);
  const printRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      const row = rowRef.current;
      const note = noteRef.current;
      const canvas = engravingRef.current;
      const rosette = createRosette(cert.credentialId);
      const seal = { far: 1, drawn: 0 };
      const light = { x: 0, y: 0, r: 0 };
      let holding = false; // the pointer has the light
      let ctx;
      let box;

      /* ---------- The seal ---------- */
      const drawSeal = () => {
        ctx.clearRect(0, 0, box.width, box.height);
        const { far } = seal;
        ctx.globalAlpha = 1 - far * 0.72;
        ctx.lineWidth = 0.75 + far * 0.5;
        rosette(ctx, {
          x: box.sealX + (box.width / 2 - box.sealX) * far,
          y: box.sealY + (box.height / 2 - box.sealY) * far,
          // Shrinking by a constant ratio feels like falling away, not like a slider
          radius: box.sealR * (box.farR / box.sealR) ** far,
          turn: far * 3.2,
          drawn: seal.drawn,
        });
      };

      /* ---------- The light ---------- */
      const placeLight = () => {
        note.style.setProperty('--x', `${light.x}px`);
        note.style.setProperty('--y', `${light.y}px`);
        note.style.setProperty('--r', `${Math.max(light.r, 0)}px`);
      };
      const lightSize = () => Math.max(note.offsetWidth * 0.19, 74);

      const measure = () => {
        const width = canvas.offsetWidth;
        const height = canvas.offsetHeight;
        const above = -canvas.offsetTop;
        const stacked = note.offsetWidth > width * 0.7;
        const side = stacked ? 0.86 : note.offsetLeft < width * 0.2 ? 0.985 : -0.02;
        box = {
          width,
          height,
          sealR: Math.max(note.offsetWidth * 0.145, 54),
          farR: Math.max(width, height) * 0.62,
          sealX: note.offsetLeft + note.offsetWidth * side,
          sealY: above + note.offsetTop + note.offsetHeight * (stacked ? 0.93 : 1),
        };
        ctx = fit(canvas, width, height);
        drawSeal();

        const print = printRef.current;
        const pctx = fit(print, note.offsetWidth, note.offsetHeight);
        pctx.lineWidth = 0.9;
        pctx.globalAlpha = 0.5;
        rosette(pctx, { x: note.offsetWidth / 2, y: note.offsetHeight / 2, radius: note.offsetWidth * 0.56 });
      };

      const onMove = (e) => {
        if (e.pointerType === 'touch') return;
        const start = !holding;
        holding = true;
        if (start && light.r < 1) Object.assign(light, { x: e.offsetX, y: e.offsetY });
        gsap.to(light, {
          x: e.offsetX,
          y: e.offsetY,
          r: lightSize(),
          duration: 0.35,
          ease: 'power3.out',
          overwrite: true,
          onUpdate: placeLight,
        });
      };
      const onLeave = () => {
        holding = false;
        gsap.to(light, { r: 0, duration: 0.45, ease: 'power3.in', overwrite: true, onUpdate: placeLight });
      };
      note.addEventListener('pointermove', onMove);
      note.addEventListener('pointerleave', onLeave);

      const still = window.matchMedia(REDUCED).matches;
      if (still) Object.assign(seal, { far: 0, drawn: 1 });
      measure();
      const resize = new ResizeObserver(measure);
      resize.observe(row);

      if (!still) {
        // Scroll winds the engraving down until it is pressed into the corner
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: row, start: 'top 85%', end: 'center 52%', scrub: 0.7, invalidateOnRefresh: true },
            onUpdate: drawSeal,
          })
          .to(seal, { drawn: 1, duration: 0.6 }, 0)
          .to(seal, { far: 0, duration: 0.95, ease: 'power2.inOut' }, 0)
          .from(note, { y: 180, rotation: '+=9', duration: 0.95, ease: 'power2.out' }, 0)
          .to(note, { scale: 0.975, duration: 0.03 }, 0.94)
          .to(note, { scale: 1, duration: 0.05 }, 0.97);

        // Then the light crosses the certificate, unless the visitor is holding it
        const pass = { t: 0 };
        gsap.to(pass, {
          t: 1,
          ease: 'none',
          scrollTrigger: { trigger: row, start: 'center 50%', end: 'bottom 35%', scrub: 0.7, invalidateOnRefresh: true },
          onUpdate: () => {
            if (holding) return;
            light.x = note.offsetWidth * (0.12 + 0.76 * pass.t);
            light.y = note.offsetHeight * (0.36 + 0.3 * Math.sin(pass.t * Math.PI));
            light.r = lightSize() * Math.min(1, Math.sin(pass.t * Math.PI) * 2.4);
            placeLight();
          },
        });
      }

      return () => {
        resize.disconnect();
        note.removeEventListener('pointermove', onMove);
        note.removeEventListener('pointerleave', onLeave);
        gsap.killTweensOf(light);
      };
    },
    { scope: rowRef }
  );

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(cert.credentialId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the ID is still there to select
    }
  };

  return (
    <article ref={rowRef} className="proof" aria-labelledby={`proof-${cert.id}`}>
      <button
        ref={noteRef}
        type="button"
        className="proof-note"
        aria-label={`Open the ${cert.title} certificate`}
        data-cursor-hide
        onClick={(e) => onOpen(cert, e.currentTarget)}
      >
        <img src={cert.image} alt="" width="1287" height="994" loading="lazy" />
        <span className="proof-print" aria-hidden="true">
          <canvas ref={printRef} />
          <span className="proof-microtext">{`${cert.credentialId} `.repeat(60)}</span>
        </span>
        <span className="proof-rim" aria-hidden="true" />
      </button>

      <canvas ref={engravingRef} className="proof-engraving" aria-hidden="true" />

      <div className="proof-text">
        <h3 id={`proof-${cert.id}`} className="font-arsenica">
          {cert.title}
        </h3>
        <p>{cert.summary}</p>
        <p>
          Exam {cert.code}. Issued {cert.issued}, valid until {cert.expires}.
        </p>
        <button type="button" className="proof-id" onClick={copyId}>
          <span className="proof-id-value">{cert.credentialId}</span>
          <span aria-live="polite">{copied ? 'Copied' : 'Copy ID'}</span>
        </button>
        <a href={cert.credlyUrl} target="_blank" rel="noopener noreferrer" className="proof-verify">
          Verify on Credly
        </a>
      </div>
    </article>
  );
}

function Viewer({ cert, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    window.lenis?.stop();
    if (!window.matchMedia(REDUCED).matches) {
      gsap.fromTo(dialog, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out' });
    }
    return () => window.lenis?.start();
  }, []);

  return (
    <dialog
      ref={ref}
      className="proof-viewer"
      aria-label={`${cert.title} certificate`}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current.close()}
    >
      <img src={cert.image} alt={`${cert.title} certificate, issued to Atharva Baodhankar`} />
      <button type="button" aria-label="Close certificate" onClick={() => ref.current.close()}>
        <X size={24} />
      </button>
    </dialog>
  );
}

export default function Certifications() {
  const fontsReady = useFontsReady();
  const sectionRef = useRef(null);
  const openerRef = useRef(null);
  const [open, setOpen] = useState(null);

  useGSAP(
    () => {
      if (!fontsReady) return undefined;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const title = new SplitText('.proofs-title', { type: 'words', mask: 'words' });
        gsap.from(title.words, {
          yPercent: 110,
          duration: 1.1,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: '.proofs-title', start: 'top 85%' },
        });
        return () => title.revert();
      });
      refreshInOrder();
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [fontsReady], revertOnUpdate: true }
  );

  const close = () => {
    setOpen(null);
    openerRef.current?.focus({ preventScroll: true });
  };

  return (
    <section id="certifications" ref={sectionRef} className="proofs" aria-labelledby="proofs-title">
      <header className="proofs-head">
        <h2 id="proofs-title" className="proofs-title font-arsenica">
          Verified Proofs
        </h2>
        <p>Each seal is drawn from the certificate’s own ID. Change one character and you’d get a different seal.</p>
      </header>

      {CERTS.map((cert) => (
        <Proof
          key={cert.id}
          cert={cert}
          onOpen={(c, opener) => {
            openerRef.current = opener;
            setOpen(c);
          }}
        />
      ))}

      {open && <Viewer cert={open} onClose={close} />}
    </section>
  );
}
