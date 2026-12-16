import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';
import SEO, { SITE_URL } from '../SEO';
import { Field } from './ui';
import './admin.css';

export default function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const signIn = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError('');
    setBusy(true);
    const result = await supabase.auth.signInWithPassword({
      email: form.get('email'),
      password: form.get('password'),
    });
    setBusy(false);
    if (result.error) setError(result.error.message);
    else navigate('/admin/projects');
  };

  return (
    <main className="adm adm-login">
      <SEO title="Admin Login | Atharva Baodhankar" url={`${SITE_URL}/admin/login`} noindex />
      <form onSubmit={signIn}>
        <h1 className="font-arsenica">Welcome back</h1>
        <Field label="Email">
          <input name="email" type="email" autoComplete="username" required />
        </Field>
        <Field label="Password">
          <input name="password" type="password" autoComplete="current-password" required />
        </Field>
        {error && (
          <p className="adm-error" role="alert">
            {error}
          </p>
        )}
        <div className="adm-actions">
          <button type="submit" className="adm-btn adm-btn-solid" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <a href="/">Back to the site</a>
        </div>
      </form>
    </main>
  );
}
