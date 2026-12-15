import SEO from './SEO';
import TransitionLink from './TransitionLink';
import './projects/ProjectDetail.css';

// Catch-all route. Marked noindex so unknown URLs are not indexed as copies of the homepage.
export default function NotFound() {
  return (
    <main className="pj pj-wait">
      <SEO title="Page not found | Atharva Baodhankar" description="This page does not exist." noindex />
      <h1 className="font-arsenica">Nothing at this address</h1>
      <p>The page has moved, or the link has a typo in it. Everything I’ve built is one click away.</p>
      <nav className="pj-links">
        <TransitionLink to="/projects" className="pj-link pj-link-solid">
          See the projects
        </TransitionLink>
        <TransitionLink to="/" className="pj-link">
          Go to the home page
        </TransitionLink>
      </nav>
    </main>
  );
}
