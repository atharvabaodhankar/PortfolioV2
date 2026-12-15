import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Magnetic from './Magnetic';
import useFontsReady from '../hooks/useFontsReady';
import { refreshInOrder } from '../lib/scrollOrder';
import { EMAIL } from '../lib/contact';
import workImg from '../assets/imgs/work.png';
import './Work.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * Contact — "A letter".
 * The headline slides past on scroll, then a sheet of paper lands. The visitor fills in the blanks,
 * presses the wax seal, and the sheet folds in three, gets sealed and flies off while their mail app
 * opens with the same letter typed out. Nothing pins here, so it never fights the sections above.
 */

const INTENTS = [
  { id: 'product', phrase: 'build a product', subject: 'Let’s build a product' },
  { id: 'web3', phrase: 'talk Web3 and ZK', subject: 'Let’s talk Web3 and ZK' },
  { id: 'cloud', phrase: 'sort out our cloud', subject: 'Help with our cloud' },
  { id: 'hello', phrase: 'just say hello', subject: 'Hello' },
];

const SEAL_PATH =
  'M50 3c9-2 15 5 23 8s15 7 18 15 2 15 5 23-1 16-6 23-8 14-16 18-15 6-24 6-17 0-24-5-15-9-19-17S1 58 3 49s3-17 8-24S22 13 30 9 41 5 50 3Z';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const istStamp = () => {
  const now = new Date();
  const fmt = (options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', ...options }).format(now);
  return {
    date: fmt({ day: '2-digit', month: 'short', year: 'numeric' }),
    time: fmt({ hour: '2-digit', minute: '2-digit', hour12: false }),
  };
};

// Three stacked strips that look like the sheet and fold over one another
const buildFold = (sheet) => {
  const { offsetWidth: w, offsetHeight: h } = sheet;
  const fold = document.createElement('div');
  fold.className = 'letter-fold';
  fold.setAttribute('aria-hidden', 'true');
  fold.inert = true;

  const strips = [0, 1, 2].map((i) => {
    const strip = document.createElement('div');
    strip.className = 'letter-strip';
    strip.style.top = `${(i * h) / 3}px`;
    strip.style.height = `${h / 3}px`;

    const copy = sheet.cloneNode(true);
    const typed = sheet.querySelectorAll('input, textarea');
    copy.querySelectorAll('input, textarea').forEach((el, n) => {
      el.value = typed[n].value;
    });
    copy.removeAttribute('style');
    Object.assign(copy.style, {
      position: 'absolute',
      top: `${(-i * h) / 3}px`,
      left: 0,
      width: `${w}px`,
      height: `${h}px`,
    });

    const face = document.createElement('div');
    face.className = 'letter-face';
    face.append(copy);
    const back = document.createElement('div');
    back.className = 'letter-face letter-back';
    strip.append(face, back);
    fold.append(strip);
    return strip;
  });

  const address = document.createElement('p');
  address.className = 'letter-address font-arsenica';
  address.textContent = 'Atharva';
  const seal = document.createElement('div');
  seal.className = 'letter-sealed';
  seal.append(sheet.querySelector('.letter-seal svg').cloneNode(true));
  strips[0].lastChild.append(address, seal);
  return { fold, strips, seal };
};

const Work = () => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const sheetRef = useRef(null);
  const phraseRef = useRef(null);
  const stopFlight = useRef(null);
  const fontsReady = useFontsReady();

  const [intent, setIntent] = useState(INTENTS[0]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [stamp, setStamp] = useState(istStamp);
  const [status, setStatus] = useState('idle'); // idle | sending | sent

  useEffect(() => {
    const id = setInterval(() => setStamp(istStamp()), 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => () => stopFlight.current?.(), []);

  useGSAP(
    () => {
      if (!fontsReady) return undefined;
      const q = gsap.utils.selector(sectionRef.current);
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const headline = q('.work-headline')[0];
        // Each line crosses at its own pace; they line up as the headline reaches mid-screen
        [-14, 18, -9].forEach((from, i) => {
          gsap.fromTo(
            q('.work-line')[i],
            { xPercent: from },
            {
              xPercent: 0,
              ease: 'none',
              scrollTrigger: { trigger: headline, start: 'top bottom', end: 'center 52%', scrub: 0.8 },
            }
          );
        });

        // The sheet drops in like paper landing on a desk
        gsap.from(sheetRef.current, {
          y: () => window.innerHeight * 0.3,
          rotation: 9,
          rotationX: -38,
          ease: 'none',
          scrollTrigger: { trigger: stageRef.current, start: 'top bottom', end: 'top 35%', scrub: 0.8 },
        });
        gsap.from(q('.letter-postmark'), {
          scale: 1.7,
          autoAlpha: 0,
          rotation: 20,
          duration: 0.35,
          ease: 'power4.in',
          scrollTrigger: { trigger: stageRef.current, start: 'top 35%', once: true },
        });
      });

      refreshInOrder();
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [fontsReady], revertOnUpdate: true }
  );

  const pickIntent = (next) => {
    if (next.id === intent.id) return;
    setIntent(next);
    if (reducedMotion()) return;
    gsap.fromTo(
      phraseRef.current,
      { yPercent: 100 },
      { yPercent: 0, duration: 0.5, ease: 'power4.out', overwrite: true }
    );
  };

  const openMail = () => {
    const who = name.trim();
    const body = [
      'Dear Atharva,',
      `${who ? `My name is ${who} and ` : ''}I’d like to ${intent.phrase}.`,
      message.trim(),
      who,
    ]
      .filter(Boolean)
      .join('\n\n');
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(intent.subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (reducedMotion()) {
      openMail();
      setStatus('sent');
      return;
    }

    setStatus('sending');
    const sheet = sheetRef.current;
    const { fold, strips, seal } = buildFold(sheet);
    stageRef.current.append(fold);
    gsap.set(sheet, { opacity: 0 });
    gsap.set(strips[0], { transformOrigin: '50% 100%' });
    gsap.set(strips[2], { transformOrigin: '50% 0%' });
    gsap.set(seal, { scale: 2.4, autoAlpha: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        fold.remove();
        setStatus('sent');
        gsap.to(sheet, { opacity: 1, duration: 0.6, ease: 'power2.out' });
      },
    });
    tl.to(strips[2], { rotationX: 179, z: 1, duration: 0.6, ease: 'power2.inOut' })
      .to(strips[0], { rotationX: -179, z: 3, duration: 0.6, ease: 'power2.inOut' }, '-=0.2')
      .to(seal, { scale: 1, autoAlpha: 1, duration: 0.22, ease: 'power4.in' }, '+=0.05')
      .to(fold, { scale: 0.96, duration: 0.07, yoyo: true, repeat: 1 })
      .to(fold, { scale: 0.62, rotation: -10, y: 40, duration: 0.45, ease: 'power2.inOut' }, '+=0.12')
      .to(fold, {
        x: () => window.innerWidth,
        y: () => -window.innerHeight * 0.75,
        rotation: 24,
        rotationY: 35,
        scale: 0.4,
        duration: 0.75,
        ease: 'power3.in',
      })
      .call(openMail);

    stopFlight.current = () => {
      tl.kill();
      fold.remove();
    };
  };

  return (
    <section id="work" ref={sectionRef} className="work" aria-labelledby="work-title">
      <h2 id="work-title" className="work-headline" aria-label="Let’s build something unbreakable">
        <span className="work-line font-arsenica">Let’s build</span>
        <span className="work-line work-line-italic">something</span>
        <span className="work-line font-arsenica">
          unbreakable<span className="work-dot">.</span>
        </span>
      </h2>

      <div ref={stageRef} className="letter-stage">
        <form ref={sheetRef} className="letter" onSubmit={handleSend} aria-label="Write me an email">
          <div className="letter-stamps" aria-hidden="true">
            <svg className="letter-postmark" viewBox="0 0 200 120">
              <defs>
                <path id="postmark-arc" d="M18 60a42 42 0 1 1 84 0a42 42 0 1 1 -84 0" />
              </defs>
              <g fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="60" cy="60" r="56" />
                <circle cx="60" cy="60" r="35" />
                {[36, 52, 68, 84].map((y) => (
                  <path key={y} d={`M114 ${y}q10 -9 21 0t21 0t21 0t21 0`} />
                ))}
              </g>
              <g fill="currentColor">
                <text className="letter-postmark-arc">
                  <textPath href="#postmark-arc" textLength="255">
                    Solapur, India · Solapur, India ·
                  </textPath>
                </text>
                <text x="60" y="58" textAnchor="middle" className="letter-postmark-date">
                  {stamp.date}
                </text>
                <text x="60" y="73" textAnchor="middle" className="letter-postmark-date">
                  {stamp.time} IST
                </text>
              </g>
            </svg>
            <div className="letter-stamp">
              <img src={workImg} alt="" loading="lazy" />
            </div>
          </div>

          <div className="letter-text font-arsenica">
            <p>Dear Atharva,</p>
            <p>
              my name is{' '}
              <input
                type="text"
                className="letter-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="your name"
                aria-label="Your name"
                autoComplete="name"
                maxLength={40}
                size={Math.max(9, name.length)}
              />{' '}
              and I’d like to{' '}
              <span className="letter-phrase">
                <span ref={phraseRef}>{intent.phrase}.</span>
              </span>
            </p>
          </div>

          <div className="letter-intents" role="group" aria-label="What is this about?">
            {INTENTS.map((it) => (
              <button
                key={it.id}
                type="button"
                aria-pressed={intent.id === it.id}
                className="letter-intent"
                onClick={() => pickIntent(it)}
              >
                {it.phrase}
              </button>
            ))}
          </div>

          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What are you building? Stack, timeline, anything useful."
            aria-label="Your message"
            className="letter-message"
          />

          <div className="letter-foot">
            <div>
              <p>Yours,</p>
              <p className="letter-signature">{name.trim() || ' '}</p>
            </div>
            <Magnetic strength={0.3}>
              <button type="submit" className="letter-seal" disabled={status === 'sending'}>
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <path className="seal-wax" d={SEAL_PATH} />
                  <circle className="seal-ring" cx="50" cy="50" r="34" />
                  <text x="50" y="57" textAnchor="middle">
                    Send
                  </text>
                </svg>
                <span className="sr-only">Send the letter</span>
              </button>
            </Magnetic>
          </div>
        </form>
      </div>

      <p className="work-status" role="status">
        {status === 'sent'
          ? `Your mail app should be open with the letter in it. If it isn’t, write to ${EMAIL}.`
          : 'The seal opens your mail app with this letter typed out, ready to send.'}
      </p>
    </section>
  );
};

export default Work;
