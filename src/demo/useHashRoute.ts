import { useCallback, useEffect, useState } from 'react';
import type { Ledger } from './types';

export type Route =
  | { view: 'workflows' }
  | { view: 'workflow'; id: string }
  | { view: 'document'; id: string }
  | { view: 'asks' }
  | { view: 'booked'; ledger?: Ledger }
  | { view: 'audit' };

const LEDGERS: Ledger[] = ['exact', 'sap', 'afas'];

export function parseHash(hash: string): Route {
  const [, view = '', arg = ''] = hash.replace(/^#/, '').split('/');
  let id = '';
  try {
    id = decodeURIComponent(arg);
  } catch {
    id = '';
  }
  switch (view) {
    case 'workflow':
      return id ? { view: 'workflow', id } : { view: 'workflows' };
    case 'doc':
      return id ? { view: 'document', id } : { view: 'workflows' };
    case 'asks':
      return { view: 'asks' };
    case 'booked':
      return LEDGERS.includes(id as Ledger) ? { view: 'booked', ledger: id as Ledger } : { view: 'booked' };
    case 'audit':
      return { view: 'audit' };
    default:
      return { view: 'workflows' };
  }
}

export function routeHash(r: Route): string {
  switch (r.view) {
    case 'workflow':
      return `#/workflow/${encodeURIComponent(r.id)}`;
    case 'document':
      return `#/doc/${encodeURIComponent(r.id)}`;
    case 'asks':
      return '#/asks';
    case 'booked':
      return r.ledger ? `#/booked/${r.ledger}` : '#/booked';
    case 'audit':
      return '#/audit';
    default:
      return '#/workflows';
  }
}

export function useHashRoute(): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  const navigate = useCallback((r: Route) => {
    const hash = routeHash(r);
    if (window.location.hash === hash) setRoute(r);
    else window.location.hash = hash; // the hashchange event updates the route
  }, []);
  return [route, navigate];
}
