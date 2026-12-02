import React, { useEffect, useRef, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import { LoaderProvider, useLoader } from './context/LoaderContext';
import { usePreloader } from './hooks/usePreloader';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import SEO, { SITE_URL } from './components/SEO';
import Hero from './components/Hero';
import { TransitionProvider } from './context/TransitionContext';
import TransitionOverlay from './components/TransitionOverlay';
import Marquee from './components/Marquee';
import About from './components/About';
import Skills from './components/Skills';
import Education from './components/Education';
import Certifications from './components/Certifications';
import Projects from './components/Projects';
import Work from './components/Work';

// Lazy load sub-routes for performance/Core Web Vitals
const ProjectsArchive = React.lazy(() => import('./components/ProjectsArchive'));
const ProjectDetail = React.lazy(() => import('./components/projects/ProjectDetail'));
import Footer from './components/Footer';

// Admin components
import Login from './components/admin/Login';
import AdminLayout from './components/admin/AdminLayout';
import Dashboard from './components/admin/Dashboard';
import ProjectManager from './components/admin/ProjectManager';
import SkillsManager from './components/admin/SkillsManager';
import WorkManager from './components/admin/WorkManager';
import ProtectedRoute from './components/admin/ProtectedRoute';

// Import images
import heroImgJpg from './assets/imgs/hero-img.jpg';
import webPhotoEditor from './assets/imgs/Web_Photo_Editor.jpg';

import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import FerroLib from './lib/ferro';

gsap.registerPlugin(ScrollTrigger);

function PortfolioPage() {
  const { isLoaded, markAsLoaded } = useLoader();
  const [heroImages, setHeroImages] = useState([]);

  useEffect(() => {
    // Collect critical hero images
    const criticalImages = [
      heroImgJpg,
      webPhotoEditor,
    ];
    setHeroImages(criticalImages);

    // Preload critical fonts
    const preloadFont = (fontFamily, fontWeight = 'normal') => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'font';
      link.type = 'font/woff2';
      link.crossOrigin = 'anonymous';
      
      // Try to find the font file in the document
      const fontFace = Array.from(document.styleSheets)
        .flatMap(sheet => {
          try {
            return Array.from(sheet.cssRules);
          } catch (e) {
            return [];
          }
        })
        .find(rule => 
          rule instanceof CSSFontFaceRule && 
          rule.style.fontFamily.includes(fontFamily)
        );
      
      if (fontFace) {
        const src = fontFace.style.src;
        const urlMatch = src.match(/url\(['"]?([^'"]+)['"]?\)/);
        if (urlMatch) {
          link.href = urlMatch[1];
          document.head.appendChild(link);
        }
      }
    };

    // Preload Arsenica font
    preloadFont('Arsenica Trial');
  }, []);

  const { progress, imagesReady, fontsReady } = usePreloader(() => {
    markAsLoaded();
  }, heroImages);

  // Lenis is now handled globally in SmoothScroll.jsx

  useEffect(() => {
    if (!isLoaded) return;

    let timer;
    // Initialize Mouse Follower after loading (desktop only)
    if (window.matchMedia('(min-width: 768px)').matches) {
      // Small delay to ensure all DOM elements are rendered
      timer = setTimeout(() => {
        // Smooth trailing Ferro.mouseFollower - Only target important interactive elements
        const cursor = FerroLib.mouseFollower(2, "14px", true, [
          ".nav-btn", ".hero-hover", ".ferro-btn",
          ".footer a", ".menu", ".footer-h1", ".hover-h1", ".project-h1", "a[href]", "button", ".project-card"
        ], 2);
        
        // Store cursor instance for cleanup
        window.ferroCursor = cursor;
      }, 100);
    }

    // ScrollTrigger refresh on load & window resize
    ScrollTrigger.refresh();
    const handleResize = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (timer) clearTimeout(timer);
      if (window.ferroCursor) {
        window.ferroCursor.destroy();
        window.ferroCursor = null;
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [isLoaded]);

  return (
    <>
      <SEO
        title="Atharva Baodhankar — Web3 & Full Stack Developer"
        description="Atharva Baodhankar is a Web3 and full-stack developer from India building ZKredential, erc4337-kit, Socio3, ChainVidya, and interactive web applications."
        url={`${SITE_URL}/`}
      />
      <Preloader progress={progress} />
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Marquee />
        <Education />
        <Certifications />
        <Projects />
        <Work />
        <Footer />
      </main>
    </>
  );
}

import SmoothScroll from './components/SmoothScroll';

function AppContent() {
  return (
    <Router>
      <TransitionProvider>
        <TransitionOverlay />
        <div id="app-content">
          <SmoothScroll>
            <React.Suspense fallback={
              <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center text-[#E4E4E7] font-mono">
                <span className="animate-pulse tracking-widest uppercase text-sm">Loading Page...</span>
              </div>
            }>
              <Routes>
                {/* Main Portfolio Route */}
                <Route path="/" element={<PortfolioPage />} />
                <Route path="/projects" element={<ProjectsArchive />} />
                <Route path="/projects/:slug" element={<ProjectDetail />} />
                
                {/* Admin Login */}
                <Route path="/admin/login" element={<Login />} />
                
                {/* Protected Admin Routes */}
                <Route
                  path="/admin/*"
                  element={
                    <ProtectedRoute>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="projects" element={<ProjectManager />} />
                  <Route path="skills" element={<SkillsManager />} />
                  <Route path="work" element={<WorkManager />} />
                </Route>
              </Routes>
            </React.Suspense>
          </SmoothScroll>
        </div>
      </TransitionProvider>
    </Router>
  );
}

function App() {
  return (
    <LoaderProvider>
      <AppContent />
    </LoaderProvider>
  );
}

export default App;
