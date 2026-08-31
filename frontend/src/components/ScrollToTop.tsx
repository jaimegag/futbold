import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Resets scroll position to the top on forward navigation (PUSH/REPLACE),
 * and preserves it on POP (browser back/forward) — UX-12, D-01.
 *
 * The effect's dependency array keys on the location's history-entry `key`
 * plus the navigation type, NOT `pathname` or `search`. React Router mints a
 * fresh key for every history entry, including a same-pathname PUSH (the
 * UX-12/adjacency case — clicking the nav link for the page you are already
 * on), so a pathname-keyed effect would silently skip that case. The initial
 * entry's key is the literal `default` and its navigation type is `POP`,
 * which is what makes the UX-12/empty case (no scroll call on first mount)
 * fall out for free rather than needing a first-render guard.
 *
 * D-01 accepted cost: Phase 82's `← Back` affordance is a `<Link>`, therefore
 * a PUSH, therefore it lands at the top of its origin page. That is accepted,
 * not a bug — do not "fix" it here. The browser's own back button is a real
 * POP and keeps its position.
 *
 * React Router's ScrollRestoration component is not used — the app uses
 * BrowserRouter + Routes, not the data-router API, so it is not available.
 */
export function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === 'POP') return;
    window.scrollTo(0, 0);
  }, [location.key, navigationType]);

  return null;
}
