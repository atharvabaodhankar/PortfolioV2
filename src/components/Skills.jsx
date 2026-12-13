import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Skills = () => {
  const containerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  
  const skillGroups = [
    {
      title: "01 / Web Engineering",
      description:
        "Designing and engineering modern web applications with a strong focus on performance, maintainability, and real-world usability.",
      skills: [
        "JavaScript (ESNext)",
        "TypeScript",
        "React",
        "Next.js",
        "Node.js",
        "Express.js",
        "REST APIs",
        "Performance Optimization"
      ]
    },
    {
      title: "02 / Blockchain & Web3 Systems",
      description:
        "Building decentralized applications and smart contract systems that prioritize security, clarity, and long-term protocol design.",
      skills: [
        "Solidity",
        "ERC-4337",
        "Account Abstraction",
        "Ethers.js",
        "IPFS",
        "Polygon",
        "Ethereum",
        "Smart Wallets"
      ]
    },
    {
      title: "03 / Backend & Distributed Systems",
      description:
        "Engineering backend and distributed systems with an emphasis on scalability, data flow, and real-time communication.",
      skills: [
        "Express.js",
        "Redis",
        "ScyllaDB",
        "WebSockets",
        "Socket.io",
        "WebRTC",
        "Event-driven Systems"
      ]
    },
    {
      title: "04 / System Design & Architecture",
      description:
        "Approaching problems with a system-first mindset — focusing on structure, data flow, and long-term scalability.",
      skills: [
        "Application Architecture",
        "Database Design",
        "Authentication",
        "Authorization",
        "Scalability",
        "API Design"
      ]
    },
    {
      title: "05 / Motion & Interaction",
      description:
        "Using motion as a functional layer — guiding attention, improving clarity, and enhancing the feel of the interface.",
      skills: [
        "GSAP",
        "ScrollTrigger",
        "Micro-interactions",
        "Interaction Design"
      ]
    },
    {
      title: "06 / Tooling & Infrastructure",
      description:
        "The tools and infrastructure that support modern, scalable, and developer-friendly systems.",
      skills: [
        "Docker",
        "GitHub Actions",
        "Supabase",
        "Firebase",
        "MongoDB",
        "PostgreSQL",
        "ScyllaDB",
        "Git"
      ]
    },
    {
      title: "07 / AI Engineering",
      description:
        "Building AI-powered applications by combining LLMs with modern web systems, retrieval, workflows, and developer tooling.",
      skills: [
        "OpenAI API",
        "Prompt Engineering",
        "RAG",
        "AI Agents",
        "Embeddings",
        "LLM Integrations"
      ]
    },
    {
      title: "08 / Cloud & Infrastructure",
      description:
        "Deploying and operating applications using modern cloud platforms, containers, and managed infrastructure.",
      skills: [
        "AWS",
        "DigitalOcean",
        "Docker",
        "Linux",
        "GitHub Actions",
        "Managed Databases",
        "Object Storage"
      ]
    },
    {
      title: "09 / Quality Engineering",
      description:
        "Improving product reliability through structured testing, UX evaluation, and bug investigation.",
      skills: [
        "Manual QA",
        "Regression Testing",
        "UX Testing",
        "Bug Reporting",
        "Product Thinking"
      ]
    },
    {
      title: "10 / Research & Exploration",
      description:
        "Exploring emerging technologies through prototypes, technical writing, and experimental systems.",
      skills: [
        "Blockchain Research",
        "Technical Writing",
        "Rapid Prototyping",
        "Developer Education"
      ]
    }
  ];


  useGSAP(() => {
    // 1. Initial reveal for Left Column
    const leftTl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top 70%',
        end: 'top 50%',
        toggleActions: 'play none none reverse',
        invalidateOnRefresh: true
      }
    });

    leftTl.from('.left-inv', {
      y: 30,
      opacity: 0,
      duration: 1.2,
      stagger: 0.15,
      ease: 'power3.out'
    });

    // 5. Left Column Parallax (Subtle)
    gsap.to('.left-column-content', {
      y: -20, // Tiny parallax drift
      ease: 'none',
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true
      }
    });

    // Animate each right-column index row on scroll
    const sections = gsap.utils.toArray('.skill-section');
    
    sections.forEach((section) => {
      const header = section.querySelector('.section-header');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 88%',
          toggleActions: 'play none none reverse',
          invalidateOnRefresh: true
        }
      });

      if (header) {
        tl.from(header, {
          y: 16,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out'
        });
      }
    });

  }, { scope: containerRef });

  return (
    <section 
      ref={containerRef} 
      className="w-full min-h-screen bg-white text-black px-6 md:px-12 lg:px-24 py-20 relative z-10 font-sans"
    >
      <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row gap-16 lg:gap-32">
        
        {/* LEFT COLUMN - STICKY */}
        <div className="lg:w-1/3 flex flex-col justify-between lg:h-[calc(100vh-160px)] lg:sticky lg:top-32 left-column-content">
          <div className="left-inv">
            <h2 
              className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tighter leading-[0.9] mb-8 font-arsenica hover-h1"
              
            >
              Areas<br/>of Craft
            </h2>
            <div className="h-1 w-24 bg-black mb-8"></div>
            <p 
              className="text-lg text-gray-500 font-normal leading-relaxed max-w-sm"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              A focused overview of how I build modern web systems — blending engineering fundamentals, decentralized technology, and thoughtful interaction design.
            </p>
          </div>
          
          <div className="left-inv hidden lg:flex items-center gap-3 opacity-60 mt-auto">
         
          </div>
        </div>

        {/* RIGHT COLUMN - INTERACTIVE INDEX LIST */}
        <div
          className="lg:w-2/3 flex flex-col pt-6 lg:pt-0 border-b border-black/15"
          onMouseLeave={() => setActiveIndex(null)}
        >
          {skillGroups.map((group, idx) => {
            const isActive = activeIndex === idx;
            const isDimmed = activeIndex !== null && !isActive;
            const cleanTitle = group.title.replace(/^\d+\s*\/\s*/, '');

            return (
              <div
                key={group.title}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(isActive ? null : idx)}
                className={`skill-section group border-t border-black/15 py-6 md:py-7 cursor-pointer transition-opacity duration-300 ${
                  isDimmed ? 'opacity-30' : 'opacity-100'
                }`}
              >
                {/* Index Row Header */}
                <div className="section-header flex items-center justify-between gap-4">
                  <div className="flex items-baseline gap-4 md:gap-7 transition-transform duration-300 ease-out group-hover:translate-x-2">
                    <span className="text-xs font-mono tracking-[0.2em] text-black/40 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3
                      data-cursor="text"
                      className="font-arsenica text-2xl sm:text-3xl md:text-4xl tracking-tight text-[#0A0A0B]"
                    >
                      {cleanTitle}
                    </h3>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="hidden sm:inline text-xs font-mono uppercase tracking-[0.18em] text-black/40 tabular-nums">
                      {String(group.skills.length).padStart(2, '0')} skills
                    </span>
                    <span className="text-lg font-mono text-black/60 w-5 text-center transition-transform duration-300">
                      {isActive ? '—' : '+'}
                    </span>
                  </div>
                </div>

                {/* Smooth Accordion Expand */}
                <div
                  className="grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    gridTemplateRows: isActive ? '1fr' : '0fr',
                    opacity: isActive ? 1 : 0,
                  }}
                >
                  <div className="overflow-hidden">
                    <div className="pt-5 pl-8 md:pl-12 space-y-4">
                      <p
                        className="text-sm md:text-base text-black/55 max-w-xl leading-relaxed"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        {group.description}
                      </p>
                      <div className="skills-list flex flex-wrap gap-x-5 gap-y-2 text-lg md:text-xl text-[#0A0A0B]">
                        {group.skills.map((skill, i) => (
                          <div key={skill} className="flex items-center gap-5">
                            <span
                              className="font-normal"
                              style={{ fontFamily: "'Inter', sans-serif" }}
                            >
                              {skill}
                            </span>
                            {i !== group.skills.length - 1 && (
                              <span className="text-black/20 font-light">/</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default Skills;
