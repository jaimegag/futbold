/**
 * Convert a display name into a safe, lowercase, hyphenated filename slug.
 *
 * - Lowercases the input.
 * - NFD-normalizes and strips combining diacritic marks (e.g. accented names -> plain ASCII).
 * - Collapses every run of non-alphanumeric characters into a single hyphen.
 * - Trims leading/trailing hyphens.
 * - Falls back to 'player' if the result would otherwise be empty, so a
 *   filename built from this slug (e.g. `${slugify(name)}-card.png`) is never
 *   just '-card.png' and never carries control characters or path-like
 *   sequences from an untrusted name field (Security V5).
 */
export function slugify(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize('NFD')
    // Strip combining diacritical marks (U+0300-U+036F) left behind by NFD normalization.
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'player';
}
