import { useEffect } from 'react';
import { setUnsaved } from '../lib/admin';

/** While `dirty`, the browser and the admin menu ask before leaving the page. */
export default function useUnsaved(dirty) {
  useEffect(() => {
    if (!dirty) return undefined;
    setUnsaved(true);
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => {
      setUnsaved(false);
      window.removeEventListener('beforeunload', warn);
    };
  }, [dirty]);
}
