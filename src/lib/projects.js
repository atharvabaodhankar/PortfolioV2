import { useCallback, useEffect, useState } from 'react';
import { FALLBACK, buildProjects } from './projectModel';

/** The built-in projects, available without loading anything. */
export const STATIC_PROJECTS = FALLBACK.projects;
export const SHOWCASE_PROJECTS = FALLBACK.showcase;

let request = null;

const loadProjects = () => {
  request ??= (async () => {
    const { supabase } = await import('./supabaseClient');
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) throw error;
    return buildProjects(data || []);
  })().catch((err) => {
    request = null; // let the next attempt try again
    throw err;
  });
  return request;
};

/** Forget the loaded list, so pages opened after an edit in the admin panel show it. */
export const refreshProjects = () => {
  request = null;
};

/** Every project, plus `showcase`: the ones on the home page. Both are usable at once. */
export function useProjects() {
  const [state, setState] = useState({ ...FALLBACK, loading: true, error: false });

  const load = useCallback(() => {
    let alive = true;
    loadProjects().then(
      (loaded) => alive && setState({ ...loaded, loading: false, error: false }),
      (err) => {
        console.error('Could not load projects:', err);
        if (alive) setState({ ...FALLBACK, loading: false, error: true });
      }
    );
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => load(), [load]);

  const retry = () => {
    setState((s) => ({ ...s, loading: true, error: false }));
    load();
  };

  return { ...state, retry };
}
