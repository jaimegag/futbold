import { vi } from 'vitest';
import { ApiError } from '@/api/client';
import { Query, Mutation, type MutationFunctionContext } from '@tanstack/react-query';
import { shouldRedirectOn401, queryClient } from './queryClient';

// Helper to construct a minimal ApiError for testing
function makeApiError(status: number, url: string): ApiError {
  return new ApiError(status, 'Error', url);
}

describe('shouldRedirectOn401', () => {
  beforeEach(() => {
    // Reset window.location.pathname to a non-login path for each test
    Object.defineProperty(window, 'location', {
      value: { pathname: '/players', replace: vi.fn() },
      writable: true,
    });
  });

  it('returns false for a non-ApiError', () => {
    expect(shouldRedirectOn401(new Error('generic error'))).toBe(false);
  });

  it('returns false for a non-401 ApiError', () => {
    expect(shouldRedirectOn401(makeApiError(403, 'http://localhost:8080/api/players'))).toBe(false);
  });

  it('returns true for a protected-route 401 (e.g. /api/players)', () => {
    expect(shouldRedirectOn401(makeApiError(401, 'http://localhost:8080/api/players'))).toBe(true);
  });

  it('returns false for an exempt public token VIEW verb /api/player/{token}/stats', () => {
    // D-14: public player-view token calls must NOT trigger a redirect
    expect(shouldRedirectOn401(makeApiError(401, 'http://localhost:8080/api/player/abc123/stats'))).toBe(false);
  });

  it('returns false for an exempt public token VIEW verb /api/player/{token}/matches', () => {
    // D-14: public player-view token calls must NOT trigger a redirect
    expect(shouldRedirectOn401(makeApiError(401, 'http://localhost:8080/api/player/abc123/matches'))).toBe(false);
  });

  it('returns false for the new exempt token endpoint /api/player/{token}/seasons', () => {
    // D-04: the whole public token boundary is exempt, including the new filter endpoints
    expect(shouldRedirectOn401(makeApiError(401, 'http://localhost:8080/api/player/abc123/seasons'))).toBe(false);
  });

  it('returns false for the new exempt token endpoint /api/player/{token}/tournaments', () => {
    // D-04: the whole public token boundary is exempt, including the new filter endpoints
    expect(shouldRedirectOn401(makeApiError(401, 'http://localhost:8080/api/player/abc123/tournaments'))).toBe(false);
  });

  it('returns false for a UUID token segment that starts with a digit', () => {
    // A real UUID can start with a digit (e.g. 123e4567-...) — it is never all-digits,
    // so it must still be treated as a public token path, not a numeric manager id.
    expect(shouldRedirectOn401(makeApiError(401, 'http://localhost:8080/api/player/123e4567-e89b-12d3-a456-426614174000/seasons'))).toBe(false);
  });

  it('returns true for the manager share-link path /api/player/{id}/token (NOT exempt — W2)', () => {
    // D-14: the share-link generate/lookup is a manager action, NOT a public view
    // The exemption must NOT match paths ending in /token
    expect(shouldRedirectOn401(makeApiError(401, 'http://localhost:8080/api/player/42/token'))).toBe(true);
  });

  it('returns true for the plural manager view path /api/players/{id}/view/stats', () => {
    // D-14: the plural path /api/players/ (not /api/player/) must still redirect
    expect(shouldRedirectOn401(makeApiError(401, 'http://localhost:8080/api/players/42/view/stats'))).toBe(true);
  });

  it('returns false when already on /login (D-13 reload-loop guard)', () => {
    Object.defineProperty(window, 'location', {
      value: { pathname: '/login', replace: vi.fn() },
      writable: true,
    });
    expect(shouldRedirectOn401(makeApiError(401, 'http://localhost:8080/api/players'))).toBe(false);
  });

  it('returns false for /api/auth/login 401 (D-11 wrong-credentials stays inline)', () => {
    // D-11: a wrong-credentials 401 from POST /api/auth/login must NOT redirect
    expect(shouldRedirectOn401(makeApiError(401, 'http://localhost:8080/api/auth/login'))).toBe(false);
  });
});

describe('cache wiring integration — QueryCache.onError and MutationCache.onError', () => {
  beforeEach(() => {
    // Reset window.location to a non-login path with a fresh replace mock for each test
    Object.defineProperty(window, 'location', {
      value: { pathname: '/players', replace: vi.fn() },
      writable: true,
    });
  });

  it('QueryCache.onError calls window.location.replace for a protected 401', () => {
    const handler = queryClient.getQueryCache().config.onError!;
    handler(makeApiError(401, 'http://localhost:8080/api/players'), {} as Query<unknown, unknown, unknown>);
    expect(window.location.replace).toHaveBeenCalledWith('/login');
  });

  it('MutationCache.onError calls window.location.replace for a protected 401 (D-16)', () => {
    const handler = queryClient.getMutationCache().config.onError!;
    handler(
      makeApiError(401, 'http://localhost:8080/api/players'),
      undefined,
      undefined,
      {} as Mutation<unknown, unknown, unknown>,
      {} as MutationFunctionContext,
    );
    expect(window.location.replace).toHaveBeenCalledWith('/login');
  });

  it('QueryCache.onError does NOT call window.location.replace for an exempt public-token 401', () => {
    const handler = queryClient.getQueryCache().config.onError!;
    handler(makeApiError(401, 'http://localhost:8080/api/player/abc123/stats'), {} as Query<unknown, unknown, unknown>);
    expect(window.location.replace).not.toHaveBeenCalled();
  });
});
