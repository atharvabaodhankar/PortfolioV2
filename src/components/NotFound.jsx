import SEO from './SEO';
import TransitionLink from './TransitionLink';

// Catch-all route. Marked noindex so unknown URLs are not indexed as copies of the homepage.
export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#0A0A0B] text-[#E4E4E7] flex flex-col items-center justify-center gap-8 p-6 text-center">
      <SEO title="Page not found | Atharva Baodhankar" description="This page does not exist." noindex />
      <p className="font-mono text-sm tracking-[0.3em] text-[#A1A1AA]">404</p>
      <h1 className="font-arsenica text-5xl md:text-7xl">Page not found</h1>
      <p className="text-[#A1A1AA] max-w-md">The page you are looking for has moved or never existed.</p>
      <nav className="flex gap-4 font-mono text-sm">
        <TransitionLink to="/" className="px-6 py-3 bg-white text-black rounded-full">
          Home
        </TransitionLink>
        <TransitionLink to="/projects" className="px-6 py-3 border border-white/20 rounded-full">
          Projects
        </TransitionLink>
      </nav>
    </main>
  );
}
