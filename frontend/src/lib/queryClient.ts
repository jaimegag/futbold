import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query'
import { ApiError } from '@/api/client'

/**
 * Determines whether a 401 ApiError should trigger a full-page redirect to /login.
 *
 * Exemptions:
 *  - D-04/D-14: the entire public player-view token boundary /api/player/{token}/*
 *    keeps its own error UI — any GET under a NON-numeric token segment is exempt
 *    (stats, matches, seasons, tournaments, …). The numeric manager share-link
 *    /api/player/{id}/token is NOT exempt and still redirects (W2).
 *  - D-11: /api/auth/login wrong-credentials 401 stays inline on the login page.
 *  - D-13: already on /login — suppress redirect to prevent reload loops.
 *
 * The plural manager view path /api/players/{id}/view/* (note 's') is NOT exempt
 * and still redirects — the match is anchored on singular /api/player/ to avoid
 * accidentally matching the manager path.
 */
export function shouldRedirectOn401(error: unknown): boolean {
  if (!(error instanceof ApiError) || error.status !== 401) return false;
  // D-04: exempt the entire public token boundary — any GET under /api/player/{token}/*
  // where the token segment is NON-numeric (UUID tokens). This does NOT match:
  //   - /api/player/{id}/token (numeric share-link — manager action, must redirect — W2)
  //   - /api/players/{id}/view/* (plural "players" — manager view, must redirect)
  // Numeric-only segment ⇒ manager id (the backend interceptor uses the same \d+ rule);
  // a UUID token is never all-digits, so this correctly exempts the public view paths.
  const tokenSeg = error.url.match(/\/api\/player\/([^/]+)\//);
  if (tokenSeg && !/^\d+$/.test(tokenSeg[1])) return false;
  // D-11: wrong-credentials 401 from POST /api/auth/login stays inline
  if (error.url.includes('/api/auth/login')) return false;
  // D-13: never redirect when already on /login (reload-loop guard)
  if (window.location.pathname === '/login') return false;
  return true;
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (shouldRedirectOn401(error)) {
        // D-10: full-page load — hard-resets all in-memory query cache and React state.
        // Use window.location.replace (not SPA navigate) so no stale protected data lingers.
        window.location.replace('/login');
      }
    },
  }),
  // D-16: mirror the same handler to MutationCache so a 401 during a mutation
  // (e.g. logged-out user submitting a delete) also bounces to /login.
  // The shared shouldRedirectOn401 predicate already handles D-11 (login exemption)
  // and D-14 (public token VIEW verbs).
  mutationCache: new MutationCache({
    onError: (error) => {
      if (shouldRedirectOn401(error)) {
        window.location.replace('/login');
      }
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status === 401) return false;
        return failureCount < 1;
      },
    },
  },
})
