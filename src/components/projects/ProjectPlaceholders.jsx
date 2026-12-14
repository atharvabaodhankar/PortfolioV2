import React, { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import SEO, { SITE_URL } from '../SEO';
import TransitionLink from '../TransitionLink';
import { ArrowLeft, ExternalLink, Github, Cpu, ShieldCheck, Mail, Navigation, GraduationCap, Info } from 'lucide-react';
import gsap from 'gsap';
import { CASE_STUDIES } from '../../data/caseStudies';
import { caseStudySeo, projectJsonLd } from '../../seo/site';

const ICONS = {
  'erc4337-kit': Cpu,
  'chainvidya': GraduationCap,
  'zeroleak': ShieldCheck,
  'roadsense': Navigation,
  'plugmail': Mail,
};

export default function ProjectPlaceholder() {
  const { slug } = useParams();
  const key = slug?.toLowerCase();
  const project = CASE_STUDIES[key];
  const containerRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    if (project) {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo('.anim-fade',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.15 }
      );
    }
  }, [slug, project]);

  if (!project) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-white flex flex-col items-center justify-center font-mono p-6">
        <SEO title="Project not found | Atharva Baodhankar" url={`${SITE_URL}/projects/${key}`} noindex />
        <h2 className="text-2xl mb-4">Project Not Found</h2>
        <p className="text-zinc-500 mb-8">The requested project details page could not be located.</p>
        <TransitionLink to="/projects" className="px-6 py-3 bg-white text-black rounded-full font-sans text-sm">
          Return to Archive
        </TransitionLink>
      </div>
    );
  }

  const IconComponent = ICONS[key] || Info;
  const seo = caseStudySeo(project, key);

  return (
    <div 
      ref={containerRef} 
      className="min-h-screen bg-[#0A0A0B] text-[#E4E4E7] font-sans selection:bg-[#E4E4E7]/10 selection:text-white"
    >
      <SEO
        title={seo.pageTitle}
        description={seo.description}
        url={`${SITE_URL}/projects/${key}`}
        type="article"
        jsonLd={projectJsonLd(seo)}
      />

      {/* Ambient glowing blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 opacity-20">
        <div className="absolute w-[600px] h-[600px] bg-gradient-to-br from-[#6366F1]/10 to-transparent rounded-full blur-[120px] -top-80 -left-60" />
        <div className="absolute w-[500px] h-[500px] bg-gradient-to-br from-[#10B981]/5 to-transparent rounded-full blur-[100px] bottom-1/4 -right-40" />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-24">
        
        {/* Navigation back */}
        <div className="anim-fade mb-16">
          <TransitionLink 
            to="/projects"
            className="inline-flex items-center gap-3 px-6 py-3 rounded-full border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 text-sm font-mono tracking-wider transition-all duration-300 group text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to Archive
          </TransitionLink>
        </div>

        {/* Header Block */}
        <header className="anim-fade space-y-8 max-w-4xl">
          <div>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-xs font-mono text-[#818CF8]">
              <IconComponent className="w-3.5 h-3.5" />
              {project.category}
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-arsenica leading-[1.05] text-white">
            {project.title}
          </h1>

          <p className="text-xl md:text-2xl text-[#A1A1AA] font-mono font-light italic leading-relaxed border-l-2 border-white/10 pl-6">
            {project.subtitle}
          </p>
        </header>

        {/* Details Grid */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-16 mt-20">
          
          {/* Main writeup */}
          <section className="anim-fade lg:col-span-7 space-y-12">
            
            {/* Overview */}
            <div className="space-y-6">
              <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[#818CF8] flex items-center gap-2">
                <Info className="w-4 h-4" />
                Overview & Context
              </h2>
              <div className="prose prose-invert prose-lg max-w-none text-[#A1A1AA] space-y-6 font-sans leading-relaxed">
                {project.description.split('\n\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Highlights */}
            <div className="space-y-6">
              <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[#818CF8] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                Key Highlights
              </h2>
              <ul className="space-y-4 font-sans text-lg text-[#A1A1AA]">
                {project.highlights.map((highlight, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#818CF8] mt-3 flex-shrink-0" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

          </section>

          {/* Sidebar */}
          <aside className="anim-fade lg:col-span-5 space-y-12">
            
            {/* Project Details Panel */}
            <div className="p-8 rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-md space-y-8">
              <h3 className="text-sm font-mono tracking-widest text-white uppercase pb-4 border-b border-white/5">
                Specifications
              </h3>

              <div className="space-y-6">
                <div>
                  <h4 className="text-[11px] font-mono text-[#A1A1AA] uppercase tracking-wider mb-2">Technologies Used</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map(tech => (
                      <span key={tech} className="px-3.5 py-1.5 rounded-full border border-white/5 bg-white/5 text-xs font-mono text-[#D4D4D8]">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-[11px] font-mono text-[#A1A1AA] uppercase tracking-wider mb-1">Status</h4>
                    <p className="text-sm font-medium text-white">Completed Experiment</p>
                  </div>
                  <div>
                    <h4 className="text-[11px] font-mono text-[#A1A1AA] uppercase tracking-wider mb-1">Developer</h4>
                    <p className="text-sm font-medium text-white">Atharva Baodhankar</p>
                  </div>
                </div>
              </div>

              {/* Links */}
              <div className="pt-6 border-t border-white/5 space-y-4">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between w-full px-6 py-4 bg-white text-black hover:bg-[#E4E4E7] transition-all duration-300 rounded-full font-medium group text-sm"
                >
                  <span>Explore Repository</span>
                  <Github size={16} />
                </a>

                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between w-full px-6 py-4 border border-white/10 text-white hover:bg-white/5 transition-all duration-300 rounded-full group text-sm font-mono"
                >
                  <span>Live URL</span>
                  <ExternalLink size={16} className="text-[#A1A1AA] group-hover:text-white" />
                </a>
              </div>
            </div>

          </aside>

        </main>
        
      </div>
    </div>
  );
}
