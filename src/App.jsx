import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LoaderProvider, useLoader } from './context/LoaderContext';
import { usePreloader } from './hooks/usePreloader';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import SEO from './components/SEO';
import { homeJsonLd } from './seo/site';
import Hero from './components/Hero';
import { TransitionProvider } from './context/TransitionContext';
import TransitionOverlay from './components/TransitionOverlay';
import Marquee from './components/Marquee';
import About from './components/About';
import Skills from './components/Skills';
import Education from './components/Education';
import Certifications from './components/Certifications';
import Projects from './components/Projects';
import Experience from './components/Experience';
import Work from './components/Work';

// Lazy load sub-routes for performance/Core Web Vitals
const ProjectsArchive = React.lazy(() => import('./components/ProjectsArchive'));
const ProjectDetail = React.lazy(() => import('./components/projects/ProjectDetail'));
const NotFound = React.lazy(() => import('./components/NotFound'));

// The admin panel is only downloaded by whoever opens it
const Login = React.lazy(() => import('./components/admin/Login'));
const AdminLayout = React.lazy(() => import('./components/admin/AdminLayout'));
const ProjectList = React.lazy(() => import('./components/admin/ProjectList'));
const ProjectEditor = React.lazy(() => import('./components/admin/ProjectEditor'));
const SkillsManager = React.lazy(() => import('./components/admin/SkillsManager'));
const WorkManager = React.lazy(() => import('./components/admin/WorkManager'));
const ProtectedRoute = React.lazy(() => import('./components/admin/ProtectedRoute'));

import Footer from './components/Footer';

import Cursor from './components/Cursor';
import SmoothScroll from './components/SmoothScroll';

import heroImg from './assets/imgs/hero.webp';

import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { refreshInOrder } from './lib/scrollOrder';

gsap.registerPlugin(ScrollTrigger);

// Images the preloader waits for before revealing the page
const CRITICAL_IMAGES = [heroImg];

function PortfolioPage() {
  const { isLoaded, markAsLoaded } = useLoader();
  const { progress } = usePreloader(markAsLoaded, CRITICAL_IMAGES);
  const { hash } = useLocation();

  useEffect(() => {
    if (!isLoaded) return;

    refreshInOrder();
    const handleResize = () => refreshInOrder();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isLoaded]);

  // Arriving with a #section in the URL: pinned sections are still taking up their space at first,
  // so keep correcting the position until things settle or the visitor scrolls. This runs on its own
  // timer because scrolling from inside a ScrollTrigger refresh event breaks triggers being created.
  useEffect(() => {
    if (!isLoaded || !hash) return undefined;
    let checks = 0;
    const timer = setInterval(() => {
      const target = document.getElementById(hash.slice(1));
      if (target && window.lenis && Math.abs(target.getBoundingClientRect().top) > 1) {
        window.lenis.resize();
        window.lenis.scrollTo(target, { immediate: true, force: true });
      }
      if (++checks >= 8) stop();
    }, 250);
    const stop = () => {
      clearInterval(timer);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    return stop;
  }, [isLoaded, hash]);

  return (
    <>
      <SEO jsonLd={homeJsonLd()} />
      <Preloader progress={progress} />
      {isLoaded && <Cursor />}
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Marquee />
        <Education />
        <Experience />
        <Certifications />
        <Projects />
        <Work />
        <Footer />
      </main>
    </>
  );
}

function AppContent() {
  return (
    <Router>
      <TransitionProvider>
        <TransitionOverlay />
        <div id="app-content">
          <SmoothScroll>
            <React.Suspense fallback={
              <div className="min-h-screen bg-[#fff]" aria-busy="true" />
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
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/admin/projects" replace />} />
                  <Route path="projects" element={<ProjectList />} />
                  <Route path="projects/:id" element={<ProjectEditor />} />
                  <Route path="skills" element={<SkillsManager />} />
                  <Route path="work" element={<WorkManager />} />
                  <Route path="*" element={<Navigate to="/admin/projects" replace />} />
                </Route>

                <Route path="*" element={<NotFound />} />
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
