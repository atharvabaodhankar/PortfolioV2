import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import { mayLeave } from '../../lib/admin';
import SEO, { SITE_URL } from '../SEO';

const PAGES = [
  ['/admin/projects', 'Projects'],
  ['/admin/skills', 'Skills'],
  ['/admin/work', 'Work history'],
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const notify = useCallback((text) => setNote({ text }), []);

  useEffect(() => {
    if (!note) return undefined;
    const timer = setTimeout(() => setNote(null), 4000);
    return () => clearTimeout(timer);
  }, [note]);

  const guard = (e) => {
    if (!mayLeave()) e.preventDefault();
  };

  const signOut = async () => {
    if (!mayLeave()) return;
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  return (
    <div className="adm">
      <SEO title="Admin | Atharva Baodhankar" url={`${SITE_URL}/admin/projects`} noindex />
      <header className="adm-bar">
        <nav aria-label="Admin">
          {PAGES.map(([to, label]) => (
            <NavLink key={to} to={to} onClick={guard}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="adm-bar-end">
          <a href="/" target="_blank" rel="noopener noreferrer">
            View site
          </a>
          <button type="button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>
      <main className="adm-main">
        <Outlet context={notify} />
      </main>
      <div className="adm-note" role="status">
        {note && <p>{note.text}</p>}
      </div>
    </div>
  );
}
