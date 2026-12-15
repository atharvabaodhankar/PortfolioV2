import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';
import SplitText from 'gsap/SplitText';
import TransitionLink from './TransitionLink';
import useFontsReady from '../hooks/useFontsReady';
import { refreshInOrder } from '../lib/scrollOrder';
import aboutImg from '../assets/imgs/about-portrait.webp';
import './About.css';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const About = () => {
  const sectionRef = useRef(null);
  const fontsReady = useFontsReady();

  useGSAP(
    () => {
      if (!fontsReady) return undefined;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // The statement inks in word by word as it is read
        const statement = new SplitText('.about-statement', { type: 'words' });
        gsap.from(statement.words, {
          opacity: 0.14,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: '.about-statement', start: 'top 82%', end: 'bottom 48%', scrub: 0.4 },
        });
        gsap.fromTo(
          '.about-print',
          { rotation: 7, y: 90 },
          {
            rotation: -3,
            y: -50,
            ease: 'none',
            scrollTrigger: { trigger: '.about-row', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          }
        );
        return () => statement.revert();
      });

      refreshInOrder();
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [fontsReady], revertOnUpdate: true }
  );

  return (
    <section id="aboutme" ref={sectionRef} className="about" aria-labelledby="about-title">
      <h2 id="about-title" className="about-statement font-arsenica">
        I care how a system fits together: how its parts talk, and what happens when everyone shows up at once.
      </h2>

      <div className="about-row">
        <div className="about-print image-container">
          <img
            src={aboutImg}
            alt="Atharva Baodhankar"
            className="about-portrait-img"
            width="480"
            height="640"
            loading="lazy"
          />
        </div>

        <div className="about-text">
          <p>
            I’m Atharva, a blockchain, Web3 and cloud engineer from Solapur. I’m studying computer engineering at MIT
            Academy of Engineering in Pune, and I build things to find out how they work.
          </p>
          <p>
            So far that has meant <TransitionLink to="/projects/zkredential">credentials you can prove without showing</TransitionLink>,{' '}
            <TransitionLink to="/projects/erc4337-kit">wallets that don’t ask for gas</TransitionLink>,{' '}
            <TransitionLink to="/projects/zeroleak">exam papers that can’t be opened early</TransitionLink> and{' '}
            <TransitionLink to="/projects/amchiscript">a programming language in Marathi and English</TransitionLink>.
          </p>
        </div>
      </div>
    </section>
  );
};

export default About;
