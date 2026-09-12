/**
 * 93-01 D-12: the token survives navigation IN THE URL, never in storage or a React
 * context. Links stay shareable, bookmarkable, and a refresh works. This is the ONLY
 * construction site for a token-carrying href on the tournament pages — every link a
 * token user follows must be built through this function.
 */
export function buildTokenHref(path: string, token: string | null | undefined): string {
  if (!token) return path;
  // T-93-04: the token is read straight off the address bar and interpolated into an
  // href, so it must not be able to carry its own delimiters into the link.
  return `${path}?token=${encodeURIComponent(token)}`;
}
