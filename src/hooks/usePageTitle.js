import { useEffect } from 'react';

const SITE = 'Global Pathway University';

/**
 * Sets the browser tab title.
 * Usage:  usePageTitle('Dashboard')
 * Result: "Dashboard | Global Pathway University"
 *
 * Pass null/undefined to just show the site name.
 */
export default function usePageTitle(page) {
  useEffect(() => {
    document.title = page ? `${page} | ${SITE}` : SITE;
    return () => { document.title = SITE; };
  }, [page]);
}
