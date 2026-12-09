// Enrutador mínimo con la History API (las rutas se sirven todas desde index.html).
import { useEffect, useState } from 'react';

export function navigate(to, { replace = false } = {}) {
  if (to === location.pathname + location.search) return;
  history[replace ? 'replaceState' : 'pushState']({}, '', to);
  window.dispatchEvent(new Event('fw:nav'));
  window.scrollTo(0, 0);
}

export function usePath() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const on = () => setPath(location.pathname);
    window.addEventListener('popstate', on);
    window.addEventListener('fw:nav', on);
    return () => {
      window.removeEventListener('popstate', on);
      window.removeEventListener('fw:nav', on);
    };
  }, []);
  return path;
}

// <a> que navega sin recargar la página.
export function linkProps(to) {
  return {
    href: to,
    onClick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      navigate(to);
    },
  };
}
