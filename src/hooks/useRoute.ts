import { useEffect, useState } from 'react';
import type { Route } from '../types';

export type Path = '/home' | '/journey' | '/settings' | `/counter/${string}`;

function parseRoute(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  const [page, ...rest] = clean.split('/');
  if (page === 'journey') return { name: 'journey' };
  if (page === 'settings') return { name: 'settings' };
  if (page === 'counter' && rest.length > 0) {
    try {
      return { name: 'counter', id: decodeURIComponent(rest.join('/')) };
    } catch {
      return { name: 'home' };
    }
  }
  return { name: 'home' };
}

export function navigate(path: Path, options?: { replace?: boolean }): void {
  const target = `#${path}`;
  if (window.location.hash === target) return;
  if (options?.replace) {
    window.history.replaceState(null, '', target);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = target;
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}
