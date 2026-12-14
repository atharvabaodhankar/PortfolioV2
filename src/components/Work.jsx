import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import ScrambleTextPlugin from 'gsap/ScrambleTextPlugin';
import { ArrowUpRight } from 'lucide-react';
import Magnetic from './Magnetic';
import useFontsReady from '../hooks/useFontsReady';
import { refreshInOrder } from '../lib/scrollOrder';
import workImg from '../assets/imgs/work.png';
import './Work.css';

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, useGSAP);

/*
 * Contact — "Open a channel".
 * Kinetic type: three oversized lines slide against each other on scroll while the portrait,
 * set inside the first line, widens. Below, a dark composer drafts a real email (intent, subject,
 * message) styled like signing a transaction, and the address itself closes the page.
 * Nothing pins here, so it can never fight the pinned sections above.
 */

const INTENTS = [
  { id: 'product', label: 'Build a product', subject: 'Product build — inquiry from portfolio' },
  { id: 'web3', label: 'Web3 & ZK systems', subject: 'Web3 / ZK architecture inquiry' },
  { id: 'cloud', label: 'Cloud & infra', subject: 'Cloud infrastructure inquiry' },
  { id: 'hello', label: 'Just say hello', subject: 'Hello from your portfolio' },
];

const EMAIL = 'baodhankaratharva@gmail.com';
const SOCIALS = [
  { label: 'GitHub', handle: '@atharvabaodhankar', href: 'https://github.com/atharvabaodhankar' },
  { label: 'LinkedIn', handle: 'in/atharva-baodhankar', href: 'https://www.linkedin.com/in/atharva-baodhankar' },
];

const formatIST = () =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());

const randomHex = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join('');

const Work = () => {
  const sectionRef = useRef(null);
  const tooltipRef = useRef(null);
  const draftRef = useRef(null);
  const fontsReady = useFontsReady();

  const [intent, setIntent] = useState(INTENTS[0]);
  const [message, setMessage] = useState('');
  const [istTime, setIstTime] = useState(formatIST);
  const [emailCopied, setEmailCopied] = useState(false);
  const [emailHovered, setEmailHovered] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setIstTime(formatIST()), 1000);
    return () => clearInterval(id);
  }, []);

  const mailtoHref = `mailto:${EMAIL}?subject=${encodeURIComponent(intent.subject)}${
    message.trim() ? `&body=${encodeURIComponent(message.trim())}` : ''
  }`;

  useGSAP(
    () => {
      if (!fontsReady) return undefined;
      const section = sectionRef.current;
      const q = gsap.utils.selector(section);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Kinetic lines drift against each other across the whole headline's time on screen
        const lines = q('.work-line');
        const drift = [-1, 1, -1];
        lines.forEach((line, i) => {
          gsap.fromTo(
            line,
            { xPercent: drift[i] * -6 },
            {
              xPercent: drift[i] * 6,
              ease: 'none',
              scrollTrigger: { trigger: q('.work-kinetic')[0], start: 'top bottom', end: 'bottom top', scrub: 0.6 },
            }
          );
        });

        // Portrait opens up inside the type
        gsap.fromTo(
          q('.work-pill'),
          { '--pill-w': '1.1em' },
          {
            '--pill-w': '2.5em',
            ease: 'none',
            scrollTrigger: { trigger: q('.work-kinetic')[0], start: 'top 85%', end: 'center 35%', scrub: 0.6 },
          }
        );
        gsap.fromTo(
          q('.work-pill img'),
          { scale: 1.5 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: q('.work-kinetic')[0], start: 'top 85%', end: 'center 35%', scrub: 0.6 },
          }
        );

        // Line words rise in once
        gsap.from(q('.work-line-inner'), {
          yPercent: 105,
          duration: 1.2,
          stagger: 0.1,
          ease: 'power4.out',
          scrollTrigger: { trigger: q('.work-kinetic')[0], start: 'top 80%', once: true },
        });

        // Composer and side column assemble
        gsap.from(q('.work-composer'), {
          y: 80,
          rotationX: 12,
          transformPerspective: 1400,
          transformOrigin: '50% 100%',
          autoAlpha: 0,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('.work-console')[0], start: 'top 80%', once: true },
        });
        gsap.from(q('.work-field'), {
          y: 18,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: 'power3.out',
          delay: 0.25,
          scrollTrigger: { trigger: q('.work-console')[0], start: 'top 80%', once: true },
        });
        gsap.from(q('.work-side > *'), {
          y: 30,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: q('.work-console')[0], start: 'top 80%', once: true },
        });

        // The address wipes in letter by letter as it scrolls up
        gsap.fromTo(
          q('.work-email-char'),
          { yPercent: 100 },
          {
            yPercent: 0,
            ease: 'power2.out',
            stagger: 0.02,
            scrollTrigger: { trigger: q('.work-email')[0], start: 'top 95%', end: 'top 60%', scrub: 0.5 },
          }
        );
      });

      refreshInOrder();
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [fontsReady], revertOnUpdate: true }
  );

  const pickIntent = (next) => {
    setIntent(next);
    if (draftRef.current) {
      gsap.to(draftRef.current, {
        scrambleText: { text: next.subject, chars: 'lowerCase', speed: 0.8 },
        duration: 0.6,
        ease: 'none',
      });
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    const hashEl = sectionRef.current?.querySelector('.work-hash');
    const done = () => {
      window.location.href = mailtoHref;
      setTimeout(() => setSending(false), 1600);
    };
    if (!hashEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      done();
      return;
    }
    gsap.to(hashEl, {
      scrambleText: { text: `0x${randomHex(40)}`, chars: '0123456789abcdef', speed: 1 },
      duration: 0.7,
      ease: 'none',
      onComplete: done,
    });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2200);
    } catch {
      window.location.href = mailtoHref;
    }
  };

  const moveTooltip = (e) => {
    if (!tooltipRef.current) return;
    gsap.to(tooltipRef.current, { x: e.clientX + 16, y: e.clientY - 40, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
  };

  return (
    <section id="work" ref={sectionRef} className="work relative bg-[#F7F6F2] text-[#0A0A0B] overflow-x-clip" aria-labelledby="work-title">
      {/* ---------- Kinetic headline ---------- */}
      <div className="work-kinetic" aria-hidden="true">
        <div className="work-line">
          <span className="work-line-mask">
            <span className="work-line-inner font-arsenica">
              Let’s build
              <span className="work-pill">
                <img src={workImg} alt="" loading="lazy" />
              </span>
            </span>
          </span>
        </div>
        <div className="work-line">
          <span className="work-line-mask">
            <span className="work-line-inner work-line-italic">something</span>
          </span>
        </div>
        <div className="work-line">
          <span className="work-line-mask">
            <span className="work-line-inner font-arsenica">
              unbreakable<span className="work-dot">.</span>
            </span>
          </span>
        </div>
      </div>
      <h2 id="work-title" className="sr-only">
        Contact: let’s build something unbreakable
      </h2>

      {/* ---------- Console ---------- */}
      <div className="work-console max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <aside className="work-side">
          <p className="work-status">
            <span className="work-pulse" />
            Available for work
          </p>
          <p className="work-side-lead">
            Smart contracts, zero-knowledge credentials, account abstraction and the cloud that runs them. Tell me what
            you’re building.
          </p>

          <dl className="work-facts">
            <div>
              <dt>Local time</dt>
              <dd className="tabular-nums">{istTime} IST</dd>
            </div>
            <div>
              <dt>Based in</dt>
              <dd>Solapur, India</dd>
            </div>
          </dl>

          <ul className="work-socials">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="work-social">
                  <span className="work-social-label font-arsenica">{s.label}</span>
                  <span className="work-social-handle">{s.handle}</span>
                  <ArrowUpRight className="work-social-arrow" />
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <form className="work-composer" onSubmit={handleSend} aria-label="Write me an email">
          <header className="work-composer-top">
            <span className="work-composer-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>new transaction · email</span>
            <span className="work-composer-net">
              <span className="work-pulse" /> network: inbox
            </span>
          </header>

          <div className="work-field">
            <span className="work-label">to</span>
            <span className="work-value">{EMAIL}</span>
          </div>

          <fieldset className="work-field work-field-intents">
            <legend className="work-label">intent</legend>
            <div className="work-intents">
              {INTENTS.map((it, i) => (
                <button
                  key={it.id}
                  type="button"
                  aria-pressed={intent.id === it.id}
                  className={`work-intent ${intent.id === it.id ? 'is-active' : ''}`}
                  onClick={() => pickIntent(it)}
                >
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {it.label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="work-field">
            <span className="work-label">subject</span>
            <span className="work-value" ref={draftRef}>
              {intent.subject}
            </span>
          </div>

          <label className="work-field work-field-msg">
            <span className="work-label">data</span>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What are you building? Stack, timeline, anything useful…"
              className="work-textarea"
              data-cursor="text"
            />
          </label>

          <footer className="work-field work-composer-foot">
            <div className="work-meta">
              <span>
                fee <b>0</b>
              </span>
              <span>
                tx <b className="work-hash">{sending ? '0x…' : 'unsigned'}</b>
              </span>
            </div>
            <Magnetic strength={0.25}>
              <button type="submit" className="work-send">
                <span>{sending ? 'Opening mail…' : 'Sign & send'}</span>
                <ArrowUpRight className="w-5 h-5" />
              </button>
            </Magnetic>
          </footer>
        </form>
      </div>

      {/* ---------- The address ---------- */}
      <div className="work-email-wrap max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
        <p className="work-email-hint">Or copy it straight · click the address</p>
        <button
          type="button"
          className="work-email font-arsenica"
          onClick={handleCopyEmail}
          onMouseEnter={() => setEmailHovered(true)}
          onMouseLeave={() => setEmailHovered(false)}
          onMouseMove={moveTooltip}
          data-cursor-hide="true"
          aria-label={`Copy email address ${EMAIL}`}
        >
          <span aria-hidden="true" className="work-email-row">
            {EMAIL.split('').map((ch, i) => (
              <span key={i} className="work-email-cell">
                <span className="work-email-char" style={{ transitionDelay: `${i * 12}ms` }}>
                  <span className="work-email-a">{ch}</span>
                  <span className="work-email-b">
                    {ch}
                  </span>
                </span>
              </span>
            ))}
          </span>
        </button>
        <span className="sr-only" aria-live="polite">
          {emailCopied ? 'Email copied' : ''}
        </span>
      </div>

      <div
        ref={tooltipRef}
        aria-hidden="true"
        className={`work-tooltip ${emailHovered || emailCopied ? 'is-on' : ''} ${emailCopied ? 'is-done' : ''}`}
      >
        {emailCopied ? 'Copied ✓' : 'Copy email'}
      </div>
    </section>
  );
};

export default Work;
