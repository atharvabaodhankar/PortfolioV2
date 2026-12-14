import React, { useEffect } from 'react';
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

import Cursor from './components/Cursor';
import SmoothScroll from './components/SmoothScroll';

import heroImgJpg from './assets/imgs/hero-img.jpg';
import webPhotoEditor from './assets/imgs/Web_Photo_Editor.jpg';

import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Images the preloader waits for before revealing the page
const CRITICAL_IMAGES = [heroImgJpg, webPhotoEditor];

function PortfolioPage() {
  const { isLoaded, markAsLoaded } = useLoader();
  const { progress } = usePreloader(markAsLoaded, CRITICAL_IMAGES);

  useEffect(() => {
    if (!isLoaded) return;

    ScrollTrigger.refresh();
    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isLoaded]);

  return (
    <>
      <SEO
        title="Atharva Baodhankar — Web3 & Full Stack Developer"
        description="Atharva Baodhankar is a Web3 and full-stack developer from India building ZKredential, erc4337-kit, Socio3, ChainVidya, and interactive web applications."
        url={`${SITE_URL}/`}
      />
      <Preloader progress={progress} />
      {isLoaded && <Cursor />}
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
