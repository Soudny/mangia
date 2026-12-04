import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/** Scrolls a row of links so the current page's is in view, on every navigation. */
export function useActiveLinkInView<Element extends HTMLElement>() {
  const ref = useRef<Element>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    ref.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [pathname]);
  return ref;
}
