import { describe, it, expect } from 'vitest';
import { slugify } from './slugify';

describe('slugify', () => {
  it('lowercases and hyphenates a simple name', () => {
    expect(slugify('Jane Doe')).toBe('jane-doe');
  });

  it('strips diacritics via NFD normalization before hyphenating', () => {
    expect(slugify('José Ñoño')).toBe('jose-nono');
  });

  it('trims leading/trailing whitespace and collapses runs of non-alphanumerics', () => {
    expect(slugify('  Leading/Trailing  ')).toBe('leading-trailing');
  });

  it('keeps digits and collapses punctuation runs into a single hyphen', () => {
    expect(slugify('R2-D2 #7!')).toBe('r2-d2-7');
  });

  it('falls back to "player" for an empty string', () => {
    expect(slugify('')).toBe('player');
  });

  it('falls back to "player" for an all-symbol name', () => {
    expect(slugify('!!!###')).toBe('player');
  });

  it('falls back to "player" for whitespace-only input', () => {
    expect(slugify('   ')).toBe('player');
  });

  it('falls back to "player" for a name with no ASCII-representable characters', () => {
    expect(slugify('日本語')).toBe('player');
  });
});
