import { Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import './admin.css';

export default function ProtectedRoute({ children }) {
  const [session, setSession] = useState(undefined); // undefined until we know

  useEffect(() => {
    supabase.auth.getSession().then(
      ({ data }) => setSession(data.session),
      () => setSession(null)
    );
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <main className="adm" aria-busy="true" />;
  return session ? children : <Navigate to="/admin/login" replace />;
}
